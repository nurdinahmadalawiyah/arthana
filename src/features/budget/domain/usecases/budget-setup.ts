import { ValidationException } from "@/core/errors";
import { PERSONA_BUDGET_BUCKETS } from "../autoBudgetConfig";
import { isBudgetingPersonaId, type BudgetingPersonaId } from "@/shared/types/budgeting-persona";
import type { BudgetRepository } from "../repositories/budget-repository";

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
      const limits = PERSONA_BUDGET_BUCKETS[method].map(({ categoryId: key }, index) => ({
        key,
        amount: allocations[index],
      }));
      return repository.saveSetup({ profileId, method, income, limits, cash });
    },
    loadBudgetAllocations: (month?: string) => repository.loadBudgetAllocations(month),
  };
}
