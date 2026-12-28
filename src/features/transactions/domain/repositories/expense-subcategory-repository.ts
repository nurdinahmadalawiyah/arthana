import type {
  CustomExpenseSubcategory,
  CustomExpenseSubcategoryIcon,
  ExpenseCategory,
} from "../transactionConfig";

export interface ExpenseSubcategoryRepository {
  listCustomExpenseSubcategories(): Promise<CustomExpenseSubcategory[]>;
  createCustomExpenseSubcategory(
    categoryId: ExpenseCategory,
    value: string,
    iconName: CustomExpenseSubcategoryIcon,
    profileId?: string
  ): Promise<CustomExpenseSubcategory | null>;
}
