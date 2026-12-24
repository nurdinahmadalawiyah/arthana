import type { CustomExpenseSubcategory, ExpenseCategory } from "../transactionConfig";

export interface ExpenseSubcategoryRepository {
  listCustomExpenseSubcategories(): Promise<CustomExpenseSubcategory[]>;
  createCustomExpenseSubcategory(
    categoryId: ExpenseCategory,
    value: string
  ): Promise<CustomExpenseSubcategory | null>;
}
