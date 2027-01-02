import { ValidationException } from "@/core/errors";
import { currentBudgetMonth } from "@/core/utils/date";
import { isBudgetingPersonaId } from "@/shared/types/budgeting-persona";
import { validMonthlyPlan } from "@/features/budget/domain/usecases/monthly-plan";
import type { FinanceActions, CommitFinance } from "./finance-action-contracts";

export function createBudgetActions(set: CommitFinance): Pick<FinanceActions, "saveMonthlyBudget"> {
  return {
    saveMonthlyBudget: (plan) =>
      set((state) => {
        if (
          plan.month !== currentBudgetMonth() ||
          !isBudgetingPersonaId(plan.method) ||
          !validMonthlyPlan(plan)
        )
          throw new ValidationException("invalid-budget-allocation");
        const existing = state.budgetPeriods[plan.month];
        if (existing && existing.method !== plan.method)
          throw new ValidationException("invalid-budget-method");
        if (
          existing &&
          Object.keys(existing.allocations).some((key) => !Object.hasOwn(plan.allocations, key))
        )
          throw new ValidationException("invalid-budget-category");
        return {
          budgetMonth: plan.month,
          budgetPeriods: {
            ...state.budgetPeriods,
            [plan.month]: {
              ...existing,
              month: plan.month,
              method: plan.method,
              income: plan.income,
              allocations: plan.allocations,
            },
          },
        };
      }),
  };
}
