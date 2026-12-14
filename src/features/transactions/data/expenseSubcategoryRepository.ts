import { getDatabase } from "@/core/storage/database";
import {
  DEFAULT_EXPENSE_SUBCATEGORY_ICON,
  EXPENSE_SUBCATEGORY_NAME_LIMIT,
  getExpenseSubcategoryNameKey,
  isCustomExpenseSubcategoryIcon,
  type CustomExpenseSubcategory,
  type CustomExpenseSubcategoryIcon,
  type ExpenseCategory,
} from "../domain/transactionConfig";

type ExpenseSubcategoryRow = Omit<CustomExpenseSubcategory, "iconName"> & {
  iconName: string | null;
};

export async function listCustomExpenseSubcategories(): Promise<CustomExpenseSubcategory[]> {
  const database = await getDatabase();
  const rows = await database.getAllAsync<ExpenseSubcategoryRow>(
    `SELECT 'custom-expense-' || id AS id, category_id AS categoryId, name, icon_name AS iconName
     FROM expense_subcategories
     ORDER BY id`
  );
  return rows.map(({ iconName, ...subcategory }) => ({
    ...subcategory,
    iconName: isCustomExpenseSubcategoryIcon(iconName)
      ? iconName
      : DEFAULT_EXPENSE_SUBCATEGORY_ICON,
  }));
}

export async function createCustomExpenseSubcategory(
  categoryId: ExpenseCategory,
  value: string,
  iconName: CustomExpenseSubcategoryIcon
) {
  const name = value.trim();
  const nameKey = getExpenseSubcategoryNameKey(name);
  if (!nameKey || name.length > EXPENSE_SUBCATEGORY_NAME_LIMIT) {
    throw new RangeError("Invalid expense category name.");
  }

  const database = await getDatabase();
  const { changes, lastInsertRowId } = await database.runAsync(
    `INSERT INTO expense_subcategories (category_id, name, name_key, icon_name)
     VALUES (?, ?, ?, ?) ON CONFLICT (category_id, name_key) DO NOTHING`,
    categoryId,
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
      } satisfies CustomExpenseSubcategory)
    : null;
}
