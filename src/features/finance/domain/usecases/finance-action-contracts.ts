import type { BudgetPeriod } from "@/features/budget/domain/entities/budget-period";
import type { GoalContribution, GoalSettings } from "@/features/goals/domain/goal";
import type {
  CashflowDraft,
  CashflowTransaction,
  TransactionRecord,
} from "@/features/transactions/domain/transactionConfig";
import type {
  PocketEntity,
  PocketDetailEdits,
} from "@/features/pockets/domain/entities/pocket-entity";
import type { FinanceWorkspace } from "../entities/finance-state";
import type { GoalBudgetWarning } from "../goal-budget";
import type { ExpenseFundingWarning } from "../transaction-balances";
type ContributionDraft = Pick<GoalContribution, "amount" | "date" | "timeLabel" | "note">;
export interface FinanceActions {
  updatePocket: (id: string, edits: PocketDetailEdits) => Promise<boolean>;
  recordTransaction: (
    transaction: CashflowDraft,
    pocket: PocketEntity,
    confirmedFunding?: ExpenseFundingWarning
  ) => Promise<boolean | ExpenseFundingWarning>;
  recordTransfer: (
    draft: Pick<CashflowTransaction, "title" | "note" | "amount" | "date" | "timeLabel">,
    source: PocketEntity,
    destination: PocketEntity
  ) => Promise<boolean>;
  editTransaction: (
    record: TransactionRecord,
    source: PocketEntity,
    destination?: PocketEntity,
    confirmation?: { goalBudget?: GoalBudgetWarning; expenseFunding?: ExpenseFundingWarning }
  ) => Promise<boolean | GoalBudgetWarning | ExpenseFundingWarning>;
  deleteTransaction: (id: string) => Promise<boolean>;
  saveMonthlyBudget: (plan: BudgetPeriod) => Promise<boolean>;
  createGoal: (settings: GoalSettings) => Promise<boolean>;
  updateGoal: (id: string, settings: GoalSettings) => Promise<boolean>;
  archiveGoal: (id: string) => Promise<boolean>;
  recordContribution: (
    goalId: string,
    draft: ContributionDraft,
    pocket: PocketEntity,
    confirmedBudget?: GoalBudgetWarning
  ) => Promise<boolean | GoalBudgetWarning>;
}

export type CommitFinance = (
  update: (state: FinanceWorkspace) => Partial<FinanceWorkspace>
) => Promise<boolean>;
