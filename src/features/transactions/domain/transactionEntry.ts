import { CATEGORY_DETAIL_MAP } from "@/features/dashboard/domain/categoryDetailConfig";
import {
  EXPENSE_CATEGORIES,
  type ExpenseCategory,
  type RecordedTransaction,
} from "./transactionConfig";
import { MOCK_TRANSACTION_MONTHS } from "./transactionMocks";

export function getLocalTransactionDate(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function getPreviewSpending(
  records: readonly RecordedTransaction[],
  allocations: Partial<Record<string, number>>,
  date: string
) {
  const month = date.slice(0, 7);
  const isDemoMonth = month === MOCK_TRANSACTION_MONTHS[0];
  const spentByCategory: Record<ExpenseCategory, number> = {
    "essential-needs": 0,
    "lifestyle-wants": 0,
  };
  for (const categoryId of EXPENSE_CATEGORIES) {
    spentByCategory[categoryId] = isDemoMonth ? CATEGORY_DETAIL_MAP[categoryId].spentAmount : 0;
  }
  let spentThatDay = 0;
  for (const record of records) {
    if (record.type === "expense" && record.categoryId && record.date.startsWith(month)) {
      spentByCategory[record.categoryId] += record.amount;
      if (record.date === date) spentThatDay += record.amount;
    }
  }

  const remainingByCategory = { ...spentByCategory };
  for (const categoryId of EXPENSE_CATEGORIES) {
    const limit = allocations[categoryId] ?? CATEGORY_DETAIL_MAP[categoryId].allocatedAmount;
    remainingByCategory[categoryId] = limit - spentByCategory[categoryId];
  }
  const budgetBalance = EXPENSE_CATEGORIES.reduce(
    (total, id) => total + remainingByCategory[id],
    0
  );
  const remainingSpending = Math.max(0, budgetBalance);
  const [year, monthNumber, day] = date.split("-").map(Number);
  const daysRemaining = new Date(year, monthNumber, 0).getDate() - day + 1;
  const openingDailyLimit = Math.floor((budgetBalance + spentThatDay) / daysRemaining);

  return {
    spentByCategory,
    remainingByCategory,
    remainingSpending,
    dailyLimit: Math.floor(remainingSpending / daysRemaining),
    dailyRemaining: Math.max(0, openingDailyLimit - spentThatDay),
    weeklyLimit: Math.floor((remainingSpending * Math.min(7, daysRemaining)) / daysRemaining),
  };
}

export function getSavingsUsed(amount: number, balance: number | null | undefined, reserved = 0) {
  if (balance == null || reserved <= 0) return 0;
  const reservedBalance = Math.max(0, Math.min(balance, reserved));
  const available = Math.max(0, balance - reservedBalance);
  return Math.max(0, Math.min(reservedBalance, amount - available));
}

export function canTransferFromBalance(amount: number, balance: number | null | undefined) {
  return Number.isSafeInteger(amount) && amount > 0 && balance != null && amount <= balance;
}
