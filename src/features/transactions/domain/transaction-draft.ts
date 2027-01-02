import {
  canUseGoalSavingsOnDate,
  getPocketSavings,
  preservesGoalFundingHistory,
  rescheduleGoalFundMovement,
  type Goal,
} from "@/features/goals/domain/goal";
import type { PocketEntity } from "@/features/pockets/domain/entities/pocket-entity";
import {
  getExpenseCategoryForSubcategory,
  type CustomExpenseSubcategories,
  type SelectableExpenseSubcategory,
  type TransactionRecord,
  type TransactionType,
} from "./transactionConfig";
import { getPreviewSpending } from "@/features/budget/domain/monthlyBudget";
import { canTransferFromBalance, getSavingsUsed } from "./transactionEntry";

export function evaluateTransactionDraft(input: {
  type: TransactionType;
  amount: number | null;
  date: string;
  today: string;
  pocket?: PocketEntity;
  destination?: PocketEntity;
  selectedGoal?: Goal;
  baseGoals: readonly Goal[];
  goals: readonly Goal[];
  subcategoryId: SelectableExpenseSubcategory | null;
  customSubcategories: CustomExpenseSubcategories;
  transactions: readonly TransactionRecord[];
  allocations: Partial<Record<string, number>>;
  transaction?: TransactionRecord;
  pocketId: string | null;
  destinationId: string | null;
  initialDestinationId: string | null;
  editingSample: boolean;
}) {
  const {
    type,
    amount,
    date,
    today,
    pocket,
    destination,
    selectedGoal,
    baseGoals,
    goals,
    subcategoryId,
    customSubcategories,
    transactions,
    allocations,
    transaction,
    pocketId,
    destinationId,
    initialDestinationId,
    editingSample,
  } = input;
  const isExpense = type === "expense",
    isTransfer = type === "transfer",
    isGoal = type === "goal";
  const pocketSavings = pocket ? getPocketSavings(pocket, baseGoals) : undefined;
  const goalExcess =
    pocketSavings?.available == null ? 0 : Math.max(0, (amount ?? 0) - pocketSavings.available);
  const categoryId = isExpense
    ? ((subcategoryId
        ? getExpenseCategoryForSubcategory(subcategoryId, customSubcategories)
        : null) ??
      transaction?.categoryId ??
      null)
    : null;
  const limits = getPreviewSpending(
    transactions.filter((record) => record.date <= date && record.id !== transaction?.id),
    allocations,
    date
  );
  const missingBudget = Boolean(isExpense && categoryId && !Object.hasOwn(allocations, categoryId));
  const unbudgetedPastExpense = missingBudget && date.slice(0, 7) < today.slice(0, 7);
  const categoryLimit =
    categoryId && !missingBudget ? limits.remainingByCategory[categoryId] : undefined;
  const overLimit =
    isExpense &&
    !unbudgetedPastExpense &&
    amount !== null &&
    amount > 0 &&
    (amount > limits.dailyLimit || (categoryLimit !== undefined && amount > categoryLimit));
  const sameFunding =
    transaction &&
    amount === transaction.amount &&
    pocketId === transaction.pocketId &&
    destinationId === initialDestinationId;
  const savingsUsed =
    isExpense && !editingSample && !sameFunding && amount !== null
      ? getSavingsUsed(amount, pocket?.balance, pocketSavings?.reserved)
      : 0;
  const hasTransferBalance =
    sameFunding || (amount !== null && canTransferFromBalance(amount, pocket?.balance));
  const transferSavings =
    isTransfer && !sameFunding && hasTransferBalance && amount !== null
      ? getSavingsUsed(amount, pocket?.balance, pocketSavings?.reserved)
      : 0;
  const goalSavingsUsed = Math.max(
    0,
    savingsUsed + transferSavings - (pocket?.reservedSavings ?? 0)
  );
  const historicalSavingsUnavailable = Boolean(
    (pocket && !canUseGoalSavingsOnDate(baseGoals, pocket.id, goalSavingsUsed, date)) ||
    (sameFunding &&
      transaction.date !== date &&
      goals.some((goal) => {
        const rescheduled = rescheduleGoalFundMovement(goal, transaction.id, date);
        return rescheduled !== goal && !preservesGoalFundingHistory(goal, rescheduled);
      }))
  );
  const canSave = Boolean(
    pocket &&
    !historicalSavingsUnavailable &&
    amount !== null &&
    Number.isSafeInteger(amount) &&
    amount > 0 &&
    (isGoal
      ? selectedGoal && (sameFunding || canTransferFromBalance(amount, pocketSavings?.available))
      : isTransfer
        ? destination && hasTransferBalance
        : !isExpense || (categoryId && (!missingBudget || unbudgetedPastExpense)))
  );
  return {
    missingBudget,
    unbudgetedPastExpense,
    sameFunding,
    pocketSavings,
    goalExcess,
    categoryId,
    limits,
    categoryLimit,
    overLimit,
    historicalSavingsUnavailable,
    hasTransferBalance,
    transferSavings,
    canSave,
  };
}
