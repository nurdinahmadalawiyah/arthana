import { DatabaseException } from "@/core/errors";
import type { Goal, GoalContribution, GoalFundMovement } from "@/features/goals/domain/goal";
import type { TransactionRecord } from "@/features/transactions/domain/transactionConfig";
import type { ArthanaIconName } from "@/shared/types/icon-name";
import type { TransactionAdjustments } from "../../domain/transaction-balances";

export interface TransactionRow {
  id: string;
  type: "income" | "expense" | "transfer";
  title: string;
  note: string | null;
  amount: number;
  pocketId: string;
  pocketLabel: string;
  destinationPocketId: string | null;
  destinationPocketLabel: string | null;
  categoryId: Extract<TransactionRecord, { type: "income" | "expense" }>["categoryId"];
  subcategoryId: Extract<TransactionRecord, { type: "income" | "expense" }>["subcategoryId"] | null;
  date: string;
  timeLabel: string;
  iconName: ArthanaIconName;
  isImpulsive: 0 | 1;
}

export function toTransaction(row: TransactionRow): TransactionRecord {
  const {
    type,
    destinationPocketId,
    destinationPocketLabel,
    categoryId,
    subcategoryId,
    isImpulsive,
    note,
    ...base
  } = row;
  const fields = { ...base, note: note ?? undefined };
  if (type === "transfer" && destinationPocketId !== null && destinationPocketLabel !== null) {
    return {
      ...fields,
      type,
      destinationPocketId,
      destinationPocketLabel,
      categoryId: null,
      isImpulsive: false,
    };
  }
  if (type === "transfer") throw new DatabaseException("invalid-stored-transfer");
  return {
    ...fields,
    type,
    categoryId,
    subcategoryId: subcategoryId ?? undefined,
    isImpulsive: isImpulsive === 1,
  };
}

export interface GoalRow {
  id: string;
  name: string;
  icon: Goal["icon"];
  targetAmount: number;
  deadline: string | null;
}

export interface ContributionRow {
  goalId: string;
  id: string;
  amount: number;
  date: string;
  pocketId: string | null;
  pocketLabel: string | null;
  timeLabel: string | null;
  note: string | null;
}

export function toContribution(row: ContributionRow): GoalContribution {
  return {
    id: row.id,
    amount: row.amount,
    date: row.date,
    pocket:
      row.pocketId && row.pocketLabel !== null
        ? { id: row.pocketId, name: row.pocketLabel }
        : undefined,
    timeLabel: row.timeLabel ?? undefined,
    note: row.note ?? undefined,
  };
}

export interface MovementRow extends Omit<GoalFundMovement, "toPocketId"> {
  goalId: string;
  toPocketId: string | null;
}

export function toMovement(row: MovementRow): GoalFundMovement {
  return {
    id: row.id,
    amount: row.amount,
    date: row.date,
    fromPocketId: row.fromPocketId,
    toPocketId: row.toPocketId ?? undefined,
  };
}

export interface AdjustmentRow {
  transactionId: string;
  pocketId: string;
  balance: number;
  savings: number;
  balanceWasUnknown: 0 | 1;
}

export function toAdjustments(rows: AdjustmentRow[]): Record<string, TransactionAdjustments> {
  const adjustments: Record<string, TransactionAdjustments> = {};
  for (const row of rows) {
    (adjustments[row.transactionId] ??= {})[row.pocketId] = {
      balance: row.balance,
      savings: row.savings,
      balanceWasUnknown: row.balanceWasUnknown === 1,
    };
  }
  return adjustments;
}
