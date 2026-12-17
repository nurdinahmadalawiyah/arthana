import type { CategorySubPocket, PocketDetailEdits } from "../categoryDetailConfig";
import type { Goal } from "@/features/goals/domain/goal";
import type { TransactionRecord } from "@/features/transactions/domain/transactionConfig";
import type { TransactionAdjustments } from "../transactionBalances";

export interface FinanceState {
  edits: Record<string, PocketDetailEdits>;
  transactions: TransactionRecord[];
  transactionSequence: number;
  transactionAdjustments: Record<string, TransactionAdjustments>;
  goals: readonly Goal[];
  goalSequence: number;
}

export function emptyFinanceState(): FinanceState {
  return {
    edits: {},
    transactions: [],
    transactionSequence: 1,
    transactionAdjustments: {},
    goals: [],
    goalSequence: 1,
  };
}

export interface FinanceWorkspace extends FinanceState {
  pockets: Record<string, CategorySubPocket>;
  categoryAllocations: Partial<Record<string, number>>;
}
