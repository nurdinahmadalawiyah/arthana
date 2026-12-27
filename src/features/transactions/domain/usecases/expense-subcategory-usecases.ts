import { ValidationException } from "@/core/errors";
import {
  EXPENSE_SUBCATEGORY_NAME_LIMIT,
  getExpenseSubcategoryNameKey,
  type ExpenseCategory,
} from "../transactionConfig";
import type { ExpenseSubcategoryRepository } from "../repositories/expense-subcategory-repository";

export function createExpenseSubcategoryUseCases(repository: ExpenseSubcategoryRepository) {
  return {
    listCustomExpenseSubcategories: () => repository.listCustomExpenseSubcategories(),
    async createCustomExpenseSubcategory(
      categoryId: ExpenseCategory,
      value: string,
      profileId?: string
    ) {
      const name = value.trim();
      if (!getExpenseSubcategoryNameKey(name) || name.length > EXPENSE_SUBCATEGORY_NAME_LIMIT) {
        throw new ValidationException("invalid-expense-subcategory-name");
      }
      return repository.createCustomExpenseSubcategory(categoryId, name, profileId);
    },
  };
}
