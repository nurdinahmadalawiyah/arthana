import {
  EXPENSE_SUBCATEGORY_NAME_LIMIT,
  getExpenseSubcategoryNameKey,
  type ExpenseCategory,
} from "../transactionConfig";
import type { ExpenseSubcategoryRepository } from "../repositories/expense-subcategory-repository";

export function createExpenseSubcategoryUseCases(repository: ExpenseSubcategoryRepository) {
  return {
    listCustomExpenseSubcategories: () => repository.listCustomExpenseSubcategories(),
    async createCustomExpenseSubcategory(categoryId: ExpenseCategory, value: string) {
      const name = value.trim();
      if (!getExpenseSubcategoryNameKey(name) || name.length > EXPENSE_SUBCATEGORY_NAME_LIMIT) {
        throw new RangeError("Invalid expense category name.");
      }
      return repository.createCustomExpenseSubcategory(categoryId, name);
    },
  };
}
