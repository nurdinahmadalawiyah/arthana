import { toLocalCalendarDate } from "@/core/utils/date";
import { BUDGET_CATEGORY_KEYS, type BudgetCategoryId } from "@/core/utils/budget-category-catalog";
import { getPreviewSpending } from "@/features/budget/domain/monthlyBudget";
import {
  getGoalContributionTotal,
  getGoalReachedDate,
  type Goal,
} from "@/features/goals/domain/goal";
import {
  EXPENSE_CATEGORIES,
  type TransactionRecord,
} from "@/features/transactions/domain/transactionConfig";

export function getCategoryBudgetSummary(
  categoryId: BudgetCategoryId,
  transactions: readonly TransactionRecord[],
  goals: readonly Goal[],
  allocations: Partial<Record<string, number>>,
  today: string,
  spending = getPreviewSpending(transactions, allocations, today)
) {
  const month = today.slice(0, 7);
  const spendingId = EXPENSE_CATEGORIES.find((id) => id === categoryId);
  const allocated = allocations[categoryId] ?? 0;
  const amount = spendingId
    ? spending.spentByCategory[spendingId]
    : goals.reduce((sum, goal) => sum + getGoalContributionTotal(goal, month), 0);
  return {
    amount,
    allocated,
    remaining: Math.max(0, allocated - amount),
    progressPercent: Math.min(100, Math.round((amount / Math.max(1, allocated)) * 100)),
    impulsiveCount: transactions.filter(
      (tx) =>
        tx.type === "expense" &&
        tx.categoryId === categoryId &&
        tx.isImpulsive &&
        tx.date.startsWith(month + "-")
    ).length,
  };
}

export function getDashboardSummary(
  transactions: readonly TransactionRecord[],
  goals: readonly Goal[],
  allocations: Partial<Record<string, number>>,
  now = new Date()
) {
  const today = toLocalCalendarDate(now);
  const recent = new Date(now);
  recent.setDate(recent.getDate() - 6);
  const weekStart = toLocalCalendarDate(recent);
  const impulsive = transactions.filter(
    (tx) => tx.type === "expense" && tx.isImpulsive && tx.date >= weekStart && tx.date <= today
  );
  const milestone = goals
    .map((goal) => ({ goal, date: getGoalReachedDate(goal) }))
    .filter(({ date }) => date !== null && date >= weekStart && date <= today)
    .sort((a, b) => (b.date ?? "").localeCompare(a.date ?? ""))[0]?.goal;
  const spending = getPreviewSpending(transactions, allocations, today);
  return {
    today,
    milestone,
    impulsiveCount: impulsive.length,
    impulsiveThisWeekAmount: impulsive.reduce((sum, tx) => sum + tx.amount, 0),
    spending,
    categories: BUDGET_CATEGORY_KEYS.map((id) => ({
      id,
      ...getCategoryBudgetSummary(id, transactions, goals, allocations, today, spending),
    })),
  };
}
