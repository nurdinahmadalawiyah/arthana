import { create } from "zustand";
import {
  createCustomExpenseSubcategory,
  listCustomExpenseSubcategories,
} from "../../data/expenseSubcategoryRepository";
import type {
  CustomExpenseSubcategories,
  CustomExpenseSubcategoryIcon,
  ExpenseCategory,
} from "../../domain/transactionConfig";

export const useExpenseSubcategoryStore = create<{
  customSubcategories: CustomExpenseSubcategories;
}>(() => ({ customSubcategories: {} }));

let loadPromise: Promise<void> | undefined;

export function loadExpenseSubcategories() {
  loadPromise ??= listCustomExpenseSubcategories()
    .then((subcategories) => {
      useExpenseSubcategoryStore.setState({
        customSubcategories: Object.fromEntries(subcategories.map((item) => [item.id, item])),
      });
    })
    .catch((error) => {
      loadPromise = undefined;
      throw error;
    });
  return loadPromise;
}

export async function addExpenseSubcategory(
  categoryId: ExpenseCategory,
  name: string,
  iconName: CustomExpenseSubcategoryIcon
) {
  await loadExpenseSubcategories();
  const subcategory = await createCustomExpenseSubcategory(categoryId, name, iconName);
  if (subcategory) {
    useExpenseSubcategoryStore.setState(({ customSubcategories }) => ({
      customSubcategories: { ...customSubcategories, [subcategory.id]: subcategory },
    }));
  }
  return subcategory;
}
