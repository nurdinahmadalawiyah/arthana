import { getDatabase } from "@/core/storage/database";
import {
  EXPENSE_SUBCATEGORY_NAME_LIMIT,
  getExpenseSubcategoryNameKey,
  type CustomExpenseSubcategory,
  type ExpenseCategory,
} from "../domain/transactionConfig";

export async function listCustomExpenseSubcategories() {
  const database = await getDatabase();
  return database.getAllAsync<CustomExpenseSubcategory>(
    `SELECT 'custom-expense-' || id AS id, category_id AS categoryId, name
     FROM expense_subcategories
     ORDER BY id`
  );
}

export async function createCustomExpenseSubcategory(categoryId: ExpenseCategory, value: string) {
  const name = value.trim();
  const nameKey = getExpenseSubcategoryNameKey(name);
  if (!nameKey || name.length > EXPENSE_SUBCATEGORY_NAME_LIMIT) {
    throw new RangeError("Invalid expense category name.");
  }

  const database = await getDatabase();
  const { changes, lastInsertRowId } = await database.runAsync(
    `INSERT INTO expense_subcategories (category_id, name, name_key)
     VALUES (?, ?, ?) ON CONFLICT (category_id, name_key) DO NOTHING`,
    categoryId,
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
}
