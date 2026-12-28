import { useSessionStore } from "@/features/auth/presentation/session-api";
import { ConflictException } from "@/core/errors";
import { create } from "zustand";
import { expenseSubcategoryUseCases } from "@/core/di/finance";
import type {
  CustomExpenseSubcategories,
  CustomExpenseSubcategoryIcon,
  ExpenseCategory,
} from "../../domain/transactionConfig";

export const useExpenseSubcategoryStore = create<{
  customSubcategories: CustomExpenseSubcategories;
}>(() => ({ customSubcategories: {} }));

let loadPromise: Promise<void> | undefined;
let generation = 0;

export function clearExpenseSubcategories() {
  generation++;
  loadPromise = undefined;
  useExpenseSubcategoryStore.setState({ customSubcategories: {} });
}

export function loadExpenseSubcategories() {
  const current = generation;
  loadPromise ??= expenseSubcategoryUseCases
    .listCustomExpenseSubcategories()
    .then((subcategories) => {
      if (current !== generation) return;
      useExpenseSubcategoryStore.setState({
        customSubcategories: Object.fromEntries(subcategories.map((item) => [item.id, item])),
      });
    })
    .catch((error) => {
      if (current === generation) loadPromise = undefined;
      throw error;
    });
  return loadPromise;
}

export async function addExpenseSubcategory(
  categoryId: ExpenseCategory,
  name: string,
  iconName: CustomExpenseSubcategoryIcon
) {
  const current = generation;
  const owner = useSessionStore.getState().local.profile?.id;
  if (!owner) throw new ConflictException("active-profile-changed");
  await loadExpenseSubcategories();
  if (current !== generation) throw new ConflictException("active-profile-changed");
  const subcategory = await expenseSubcategoryUseCases.createCustomExpenseSubcategory(
    categoryId,
    name,
    iconName,
    owner
  );
  if (current !== generation) throw new ConflictException("active-profile-changed");
  if (subcategory) {
    useExpenseSubcategoryStore.setState(({ customSubcategories }) => ({
      customSubcategories: { ...customSubcategories, [subcategory.id]: subcategory },
    }));
  }
  return subcategory;
}
