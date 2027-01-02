import { decodePocketId } from "@/core/storage/pocket-id";
import { isCalendarDate } from "@/core/utils/date";
import { DatabaseException } from "@/core/errors";
import {
  GOAL_ICONS,
  type Goal,
  type GoalContribution,
  type GoalFundMovement,
} from "@/features/goals/domain/goal";
import {
  EXPENSE_CATEGORIES,
  type TransactionRecord,
} from "@/features/transactions/domain/transactionConfig";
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
  if (
    !["expense", "income", "transfer"].includes(row.type) ||
    !Number.isSafeInteger(row.amount) ||
    row.amount <= 0 ||
    !decodePocketId(row.pocketId) ||
    !isCalendarDate(row.date) ||
    !row.id ||
    (row.categoryId !== null && !EXPENSE_CATEGORIES.includes(row.categoryId)) ||
    ![0, 1].includes(row.isImpulsive)
  )
    throw new DatabaseException("invalid-stored-transaction");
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
  if (
    type === "transfer" &&
    destinationPocketId !== null &&
    decodePocketId(destinationPocketId) &&
    destinationPocketId !== row.pocketId &&
    destinationPocketLabel !== null
  ) {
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
  archivedOn: string | null;
}

export function toGoal(
  row: GoalRow,
  contributions: GoalContribution[],
  movements: GoalFundMovement[]
): Goal {
  if (
    !row.id ||
    !row.name.trim() ||
    !GOAL_ICONS.includes(row.icon) ||
    !Number.isSafeInteger(row.targetAmount) ||
    row.targetAmount <= 0 ||
    (row.deadline !== null && !isCalendarDate(row.deadline)) ||
    (row.archivedOn !== null && !isCalendarDate(row.archivedOn))
  )
    throw new DatabaseException("invalid-stored-goal");
  const { archivedOn, ...goal } = row;
  return { ...goal, ...(archivedOn && { archivedOn }), contributions, movements };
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
  if (
    !row.id ||
    !Number.isSafeInteger(row.amount) ||
    row.amount <= 0 ||
    !isCalendarDate(row.date) ||
    (row.pocketId === null) !== (row.pocketLabel === null) ||
    (row.pocketId !== null && !decodePocketId(row.pocketId))
  )
    throw new DatabaseException("invalid-stored-contribution");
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
  if (
    !row.id ||
    !Number.isSafeInteger(row.amount) ||
    row.amount <= 0 ||
    !isCalendarDate(row.date) ||
    !decodePocketId(row.fromPocketId) ||
    (row.toPocketId !== null &&
      (!decodePocketId(row.toPocketId) || row.toPocketId === row.fromPocketId))
  )
    throw new DatabaseException("invalid-stored-goal-movement");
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
  const adjustments = new Map<string, TransactionAdjustments>();
  for (const row of rows) {
    if (
      !row.transactionId ||
      !decodePocketId(row.pocketId) ||
      !Number.isSafeInteger(row.balance) ||
      !Number.isSafeInteger(row.savings) ||
      ![0, 1].includes(row.balanceWasUnknown)
    )
      throw new DatabaseException("invalid-stored-transaction-adjustment");
    const transaction = adjustments.get(row.transactionId) ?? {};
    transaction[row.pocketId] = {
      balance: row.balance,
      savings: row.savings,
      balanceWasUnknown: row.balanceWasUnknown === 1,
    };
    adjustments.set(row.transactionId, transaction);
  }
  return Object.fromEntries(adjustments);
}

export type PocketWriteModel = Pick<
  import("@/features/pockets/domain/entities/pocket-entity").PocketEntity,
  | "id"
  | "name"
  | "type"
  | "balance"
  | "reservedSavings"
  | "iconName"
  | "iconColor"
  | "iconImageBase64"
  | "categoryIds"
>;

export interface FinanceWorkspaceModel {
  transactionSequence: number;
  goalSequence: number;
  transactions: readonly TransactionRecord[];
  transactionAdjustments: Record<string, TransactionAdjustments>;
  goals: readonly Goal[];
  pockets: Record<string, PocketWriteModel>;
}
