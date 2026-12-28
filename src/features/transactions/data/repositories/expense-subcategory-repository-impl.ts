import { DatabaseException, ValidationException, withException } from "@/core/errors";
import {
  EXPENSE_SUBCATEGORY_NAME_LIMIT,
  getExpenseSubcategoryNameKey,
  isCustomExpenseSubcategoryIcon,
  type CustomExpenseSubcategoryIcon,
  type ExpenseCategory,
} from "../../domain/transactionConfig";
import type { ExpenseSubcategoryRepository } from "../../domain/repositories/expense-subcategory-repository";
import * as source from "../datasources/expense-subcategory-datasource";
import { toExpenseSubcategory } from "../models/expense-subcategory-model";

export async function listCustomExpenseSubcategories() {
  return (await source.listCustomExpenseSubcategories()).map(toExpenseSubcategory);
}
export async function createCustomExpenseSubcategory(
  categoryId: ExpenseCategory,
  value: string,
  iconName: CustomExpenseSubcategoryIcon,
  profileId?: string
) {
  const name = value.trim();
  const nameKey = getExpenseSubcategoryNameKey(name);
  if (!nameKey || name.length > EXPENSE_SUBCATEGORY_NAME_LIMIT)
    throw new ValidationException("invalid-expense-subcategory-name");
  if (!isCustomExpenseSubcategoryIcon(iconName))
    throw new ValidationException("invalid-expense-subcategory-icon");
  const row = await source.createCustomExpenseSubcategory(
    categoryId,
    name,
    nameKey,
    iconName,
    profileId
  );
  return row ? toExpenseSubcategory(row) : null;
}

const withDatabase = <T>(operation: () => Promise<T>) =>
  withException(
    operation,
    (cause) => new DatabaseException("expense-subcategory-database-failed", undefined, cause)
  );

export const expenseSubcategoryRepositoryImpl = {
  listCustomExpenseSubcategories: () => withDatabase(listCustomExpenseSubcategories),
  createCustomExpenseSubcategory: (categoryId, value, iconName, profileId) =>
    withDatabase(() => createCustomExpenseSubcategory(categoryId, value, iconName, profileId)),
} satisfies ExpenseSubcategoryRepository;
