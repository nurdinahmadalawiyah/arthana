import { BUDGET_CATEGORY_KEYS } from "@/core/utils/budget-category-catalog";
import { isBudgetingPersonaId, type BudgetingPersonaId } from "@/shared/types/budgeting-persona";
import { getDefaultBucketAmounts, PERSONA_BUDGET_BUCKETS } from "../autoBudgetConfig";
import type { BudgetPeriod, BudgetPeriods } from "../entities/budget-period";

export function getPreviousBudget(periods: BudgetPeriods, month: string) {
  return Object.values(periods)
    .filter((period) => period.month < month)
    .sort((a, b) => b.month.localeCompare(a.month))[0];
}

export function validMonthlyPlan(period: BudgetPeriod): boolean {
  return (
    /^\d{4}-(0[1-9]|1[0-2])$/.test(period.month) &&
    isBudgetingPersonaId(period.method) &&
    Number.isSafeInteger(period.income) &&
    period.income > 0 &&
    BUDGET_CATEGORY_KEYS.every((key) => Object.hasOwn(period.allocations, key)) &&
    Object.values(period.allocations).every(
      (amount) => Number.isSafeInteger(amount) && amount >= 0
    ) &&
    Object.values(period.allocations).reduce((sum, amount) => sum + amount, 0) === period.income
  );
}

export function buildMonthlyPlan(
  periods: BudgetPeriods,
  month: string,
  method: BudgetingPersonaId,
  activeKeys: readonly string[]
): BudgetPeriod | undefined {
  if (periods[month]) return periods[month];
  const previous = getPreviousBudget(periods, month);
  if (!previous) return undefined;
  const allocations =
    previous.method === method
      ? Object.fromEntries(
          Object.entries(previous.allocations).filter(([key]) => activeKeys.includes(key))
        )
      : Object.fromEntries(
          PERSONA_BUDGET_BUCKETS[method].map(({ categoryId }, index) => [
            categoryId,
            getDefaultBucketAmounts(method, previous.income)[index],
          ])
        );
  // Never silently discard a positive archived allocation or invent money for an unbalanced plan.
  const plan = { month, method, income: previous.income, allocations };
  return validMonthlyPlan(plan) ? plan : undefined;
}
