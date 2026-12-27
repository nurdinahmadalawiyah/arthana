import { DatabaseException } from "@/core/errors";
import {
  DEFAULT_EXPENSE_SUBCATEGORY_ICON,
  EXPENSE_CATEGORIES,
  isCustomExpenseSubcategoryIcon,
  type CustomExpenseSubcategory,
  type CustomExpenseSubcategoryId,
} from "../../domain/transactionConfig";
export interface ExpenseSubcategoryModel {
  id: string;
  categoryId: string;
  name: string;
  iconName: string | null;
}
export function toExpenseSubcategory(row: ExpenseSubcategoryModel): CustomExpenseSubcategory {
  const categoryId = EXPENSE_CATEGORIES.find((key) => key === row.categoryId);
  if (!/^custom-expense-[1-9]\d*$/.test(row.id) || !row.name.trim() || !categoryId)
    throw new DatabaseException("invalid-stored-expense-subcategory");
  return {
    id: row.id as CustomExpenseSubcategoryId,
    categoryId,
    name: row.name,
    iconName: isCustomExpenseSubcategoryIcon(row.iconName)
      ? row.iconName
      : DEFAULT_EXPENSE_SUBCATEGORY_ICON,
  };
}
