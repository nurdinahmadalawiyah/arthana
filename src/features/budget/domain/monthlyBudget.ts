import { CATEGORY_DETAIL_MAP } from "@/features/dashboard/domain/categoryDetailConfig";
import {
  EXPENSE_CATEGORIES,
  type ExpenseCategory,
  type RecordedTransaction,
} from "@/features/transactions/domain/transactionConfig";

export function getMonthlyBudget(
  transactions: readonly RecordedTransaction[],
  allocations: Partial<Record<string, number>>,
  month: string
) {
  const spentByCategory: Record<ExpenseCategory, number> = {
    "essential-needs": 0,
    "lifestyle-wants": 0,
  };
  let totalIncome = 0;
  let totalExpense = 0;
  const monthPrefix = `${month}-`;

  for (const transaction of transactions) {
    if (!transaction.date.startsWith(monthPrefix)) continue;

    if (transaction.type === "income") {
      totalIncome += transaction.amount;
    } else if (transaction.type === "expense") {
      totalExpense += transaction.amount;
      if (transaction.categoryId) spentByCategory[transaction.categoryId] += transaction.amount;
    }
  }

  const allocatedByCategory = { ...spentByCategory };
  const remainingByCategory = { ...spentByCategory };
  let totalAllocated = 0;
  let budgetBalance = 0;

  for (const categoryId of EXPENSE_CATEGORIES) {
    const allocated = allocations[categoryId] ?? CATEGORY_DETAIL_MAP[categoryId].allocatedAmount;
    const remaining = allocated - spentByCategory[categoryId];
    allocatedByCategory[categoryId] = allocated;
    remainingByCategory[categoryId] = remaining;
    totalAllocated += allocated;
    budgetBalance += remaining;
  }

  return {
    totalIncome,
    totalExpense,
    totalAllocated,
    allocatedByCategory,
    spentByCategory,
    remainingByCategory,
    budgetBalance,
    remainingSpending: Math.max(0, budgetBalance),
  };
}
