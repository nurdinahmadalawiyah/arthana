import { ValidationException } from "@/core/errors";
import { BUDGET_CATEGORY_KEYS } from "@/core/utils/budget-category-catalog";
import { isBudgetingPersonaId, type BudgetingPersonaId } from "@/shared/types/budgeting-persona";
import type { BudgetRepository } from "../repositories/budget-repository";

const CATEGORY_ORDER: Record<BudgetingPersonaId, readonly string[]> = {
  rule_50_30_20: BUDGET_CATEGORY_KEYS,
  kakeibo: BUDGET_CATEGORY_KEYS,
  zero_based: BUDGET_CATEGORY_KEYS,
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
      profileId: string,
      method: BudgetingPersonaId,
      income: number,
      allocations: readonly number[],
      cash: number
    ) {
      if (!profileId || !isBudgetingPersonaId(method) || !validSetup(income, allocations, cash))
        throw new ValidationException("invalid-budget-setup");
      const limits = CATEGORY_ORDER[method].map((key, index) => ({
        key,
        amount: allocations[index],
      }));
      return repository.saveSetup({ profileId, method, income, limits, cash });
    },
    loadBudgetAllocations: () => repository.loadBudgetAllocations(),
  };
}
