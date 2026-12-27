import { DatabaseException } from "@/core/errors";
import { EXPENSE_CATEGORIES, type CustomExpenseSubcategory } from "../../domain/transactionConfig";
export interface ExpenseSubcategoryModel {
  id: string;
  categoryId: string;
  name: string;
}
export function toExpenseSubcategory(row: ExpenseSubcategoryModel): CustomExpenseSubcategory {
  if (
    !/^custom-expense-[1-9]\d*$/.test(row.id) ||
    !row.name.trim() ||
    !EXPENSE_CATEGORIES.some((key) => key === row.categoryId)
  )
    throw new DatabaseException("invalid-stored-expense-subcategory");
  return row as CustomExpenseSubcategory;
}
