import type { CustomExpenseSubcategories } from "@/features/transactions/domain/transactionConfig";
import type { FinanceActions, CommitFinance } from "./finance-action-contracts";
import { createTransactionActions } from "./transaction-actions";
import { createPocketActions } from "./pocket-actions";
import { createBudgetActions } from "./budget-actions";
import { createGoalActions } from "./goal-actions";
export type { FinanceActions } from "./finance-action-contracts";
export { getTransactionEditBase } from "./transaction-actions";

export function createFinanceActions(
  commit: CommitFinance,
  getCustomSubcategories: () => CustomExpenseSubcategories
): FinanceActions {
  return {
    ...createTransactionActions(commit, getCustomSubcategories),
    ...createPocketActions(commit),
    ...createBudgetActions(commit),
    ...createGoalActions(commit),
  };
}
