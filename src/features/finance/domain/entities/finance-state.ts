import type { BudgetPeriods } from "@/features/budget/domain/entities/budget-period";
import type { PocketEntity } from "@/features/pockets/domain/entities/pocket-entity";
import type { Goal } from "@/features/goals/domain/goal";
import type { TransactionRecord } from "@/features/transactions/domain/transactionConfig";
import type { TransactionAdjustments } from "../transaction-balances";

export interface FinanceState {
  transactions: TransactionRecord[];
  transactionSequence: number;
  transactionAdjustments: Record<string, TransactionAdjustments>;
  goals: readonly Goal[];
  goalSequence: number;
}

export function emptyFinanceState(): FinanceState {
  return {
    transactions: [],
    transactionSequence: 1,
    transactionAdjustments: {},
    goals: [],
    goalSequence: 1,
  };
}

export interface FinanceWorkspace extends FinanceState {
  pockets: Record<string, PocketEntity>;
  budgetPeriods: BudgetPeriods;
  budgetMonth: string;
}
