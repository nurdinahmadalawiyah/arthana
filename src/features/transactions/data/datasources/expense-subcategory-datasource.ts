import {
  getProfileDatabase,
  withProfileTransaction,
  withOwnedProfileTransaction,
  type ProfileDatabase,
} from "@/core/storage/database";
import { requireCategoryId } from "@/core/storage/budget-category";
import type { ExpenseSubcategoryModel } from "../models/expense-subcategory-model";

export async function listCustomExpenseSubcategories() {
  const { database, userId } = await getProfileDatabase();
  return database.getAllAsync<ExpenseSubcategoryModel>(
    `SELECT 'custom-expense-' || subcategory.id AS id, category.category_key AS categoryId,
       subcategory.name, subcategory.icon_name AS iconName
     FROM expense_subcategories AS subcategory
     JOIN budget_categories AS category
       ON category.user_id = subcategory.user_id AND category.id = subcategory.category_id
     WHERE subcategory.user_id = ? AND subcategory.archived_at IS NULL
     ORDER BY subcategory.id`,
    userId
  );
}

export async function createCustomExpenseSubcategory(
  categoryId: string,
  name: string,
  nameKey: string,
  iconName: string,
  profileId?: string
) {
  const transact = profileId
    ? (task: (context: ProfileDatabase) => Promise<ExpenseSubcategoryModel | null>) =>
        withOwnedProfileTransaction(profileId, task)
    : withProfileTransaction;
  return transact(async (context) => {
    const { database, userId } = context;
    const storedCategoryId = await requireCategoryId(context, categoryId);
    const { changes, lastInsertRowId } = await database.runAsync(
      `INSERT INTO expense_subcategories (user_id, category_id, name, name_key, icon_name)
       VALUES (?, ?, ?, ?, ?)
       ON CONFLICT (user_id, category_id, name_key) WHERE archived_at IS NULL DO NOTHING`,
      userId,
      storedCategoryId,
      name,
      nameKey,
      iconName
    );
    return changes
      ? ({
          id: `custom-expense-${lastInsertRowId}`,
          categoryId,
          name,
          iconName,
        } satisfies ExpenseSubcategoryModel)
      : null;
  });
}
