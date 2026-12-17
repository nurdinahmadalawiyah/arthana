import type { BudgetingPersonaId } from "@/features/quiz/domain/quizConfig";
import type { BudgetRepository } from "../repositories/budget-repository";

const SETUP_CATEGORY_KEYS = ["essential-needs", "lifestyle-wants", "saving-investing"] as const;
const CATEGORY_ORDER: Record<BudgetingPersonaId, readonly string[]> = {
  rule_50_30_20: SETUP_CATEGORY_KEYS,
  kakeibo: SETUP_CATEGORY_KEYS,
  zero_based: SETUP_CATEGORY_KEYS,
  sinking_fund: ["essential-needs", "saving-investing", "lifestyle-wants"],
  fire_mode: ["saving-investing", "essential-needs", "lifestyle-wants"],
};

export function validSetup(income: number, allocations: readonly number[], cash: number) {
  return (
    Number.isSafeInteger(income) &&
    income > 0 &&
    Number.isSafeInteger(cash) &&
    cash >= 0 &&
    allocations.length === 3 &&
    allocations.every((value) => Number.isSafeInteger(value) && value >= 0) &&
    allocations.reduce((total, value) => total + value, 0) === income
  );
}

export function createBudgetUseCases(repository: BudgetRepository) {
  return {
    async saveInitialSetup(
      method: BudgetingPersonaId,
      income: number,
      allocations: readonly number[],
      cash: number
    ) {
      if (!validSetup(income, allocations, cash)) throw new Error("Invalid budget setup.");
      const limits = CATEGORY_ORDER[method].map((key, index) => ({
        key,
        amount: allocations[index],
      }));
      return repository.saveSetup({ method, income, limits, cash });
    },
    loadBudgetAllocations: () => repository.loadBudgetAllocations(),
  };
}
