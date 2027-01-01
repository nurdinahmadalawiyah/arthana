import { isCalendarDate } from "@/core/utils/date";
import {
  EXPENSE_CATEGORIES,
  type RecordedTransaction,
} from "@/features/transactions/domain/transactionConfig";
import type { PocketEntity } from "@/features/pockets/domain/entities/pocket-entity";
import type { BudgetPeriods } from "./entities/budget-period";
import { getMonthlyBudget } from "./monthlyBudget";

export function isReportMonth(value: unknown): value is string {
  return (
    typeof value === "string" &&
    /^\d{4}-(0[1-9]|1[0-2])$/.test(value) &&
    isCalendarDate(value + "-01")
  );
}

export function getReportMonths(
  transactions: readonly RecordedTransaction[],
  periods: BudgetPeriods,
  currentMonth: string,
  selectedMonth: string
) {
  return [
    ...new Set(
      [
        currentMonth,
        selectedMonth,
        ...Object.keys(periods),
        ...transactions.map(({ date }) => date.slice(0, 7)),
      ].filter(isReportMonth)
    ),
  ].sort();
}

export function getCategoryPriorities(budget: ReturnType<typeof getMonthlyBudget>) {
  return EXPENSE_CATEGORIES.map((id) => {
    const allocated = budget.allocatedByCategory[id];
    const spent = budget.spentByCategory[id];
    const remaining = budget.remainingByCategory[id];
    const usage = allocated > 0 ? spent / allocated : spent > 0 ? Infinity : 0;
    return { id, allocated, spent, remaining, usage };
  }).sort((a, b) => (a.usage === b.usage ? a.remaining - b.remaining : b.usage - a.usage));
}

export type CategoryPriority = ReturnType<typeof getCategoryPriorities>[number];
export type MonthlyBudget = ReturnType<typeof getMonthlyBudget>;

export function getFinancialReport(
  transactions: readonly RecordedTransaction[],
  periods: BudgetPeriods,
  month: string,
  currentMonth: string
) {
  const selectedPeriod = periods[month];
  const currentPeriod = periods[currentMonth];
  const allocations = selectedPeriod?.allocations ?? currentPeriod?.allocations ?? {};
  const budget = getMonthlyBudget(transactions, allocations, month);
  const budgetedExpense = budget.totalAllocated - budget.budgetBalance;
  const plannedExpense = EXPENSE_CATEGORIES.reduce(
    (sum, id) =>
      selectedPeriod && Object.hasOwn(selectedPeriod.allocations, id)
        ? sum + budget.spentByCategory[id]
        : sum,
    0
  );
  const impulsive = transactions.filter(
    (tx) => tx.type === "expense" && tx.isImpulsive && tx.date.startsWith(month + "-")
  );

  return {
    budget,
    priorities: getCategoryPriorities(budget),
    budgetedExpense,
    unbudgetedExpense: budget.totalExpense - plannedExpense,
    impulsiveCount: impulsive.length,
    impulsiveAmount: impulsive.reduce((sum, tx) => sum + tx.amount, 0),
    allocationSource: selectedPeriod ? "selected" : currentPeriod ? "current" : "unavailable",
  } as const;
}

export function getTotalPocketBalance(pockets: readonly PocketEntity[]): number | null {
  let total = 0;
  for (const pocket of pockets) {
    if (pocket.balance == null) return null;
    total += pocket.balance;
  }
  return total;
}
