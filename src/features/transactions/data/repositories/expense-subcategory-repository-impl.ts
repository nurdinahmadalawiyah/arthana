import { DatabaseException, ValidationException, withException } from "@/core/errors";
import { getProfileDatabase, withProfileTransaction } from "@/core/storage/database";
import { requireCategoryId } from "@/core/storage/budget-category";
import {
  EXPENSE_SUBCATEGORY_NAME_LIMIT,
  getExpenseSubcategoryNameKey,
  type CustomExpenseSubcategory,
  type ExpenseCategory,
} from "../../domain/transactionConfig";

import type { ExpenseSubcategoryRepository } from "../../domain/repositories/expense-subcategory-repository";

export async function listCustomExpenseSubcategories() {
  const { database, userId } = await getProfileDatabase();
  return database.getAllAsync<CustomExpenseSubcategory>(
    `SELECT 'custom-expense-' || subcategory.id AS id, category.category_key AS categoryId,
       subcategory.name
     FROM expense_subcategories AS subcategory
     JOIN budget_categories AS category
       ON category.user_id = subcategory.user_id AND category.id = subcategory.category_id
     WHERE subcategory.user_id = ? AND subcategory.archived_at IS NULL
     ORDER BY subcategory.id`,
    userId
  );
}

export async function createCustomExpenseSubcategory(categoryId: ExpenseCategory, value: string) {
  const name = value.trim();
  const nameKey = getExpenseSubcategoryNameKey(name);
  if (!nameKey || name.length > EXPENSE_SUBCATEGORY_NAME_LIMIT) {
    throw new ValidationException("invalid-expense-subcategory-name");
  }

  return withProfileTransaction(async (context) => {
    const { database, userId } = context;
    const storedCategoryId = await requireCategoryId(context, categoryId);
    const { changes, lastInsertRowId } = await database.runAsync(
      `INSERT INTO expense_subcategories (user_id, category_id, name, name_key)
       VALUES (?, ?, ?, ?)
       ON CONFLICT (user_id, category_id, name_key) WHERE archived_at IS NULL DO NOTHING`,
      userId,
      storedCategoryId,
      name,
      nameKey
    );
    return changes
      ? ({
          id: `custom-expense-${lastInsertRowId}`,
          categoryId,
          name,
        } satisfies CustomExpenseSubcategory)
      : null;
  });
}

const withDatabase = <T>(operation: () => Promise<T>) =>
  withException(
    operation,
    (cause) => new DatabaseException("expense-subcategory-database-failed", undefined, cause)
  );

export const expenseSubcategoryRepositoryImpl = {
  listCustomExpenseSubcategories: () => withDatabase(listCustomExpenseSubcategories),
  createCustomExpenseSubcategory: (categoryId, value) =>
    withDatabase(() => createCustomExpenseSubcategory(categoryId, value)),
} satisfies ExpenseSubcategoryRepository;
