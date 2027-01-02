import { NotFoundException, ValidationException } from "@/core/errors";
import {
  applyGoalFundMovement,
  canUseGoalSavingsOnDate,
  getGoalPocketAmount,
  getGoalPocketAmountAvailableFrom,
  getPocketSavings,
  type Goal,
} from "@/features/goals/domain/goal";
import {
  getTransactionPockets,
  type TransactionRecord,
} from "@/features/transactions/domain/transactionConfig";
import {
  canTransferFromBalance,
  getSavingsUsed,
} from "@/features/transactions/domain/transactionEntry";
import type { PocketEntity } from "@/features/pockets/domain/entities/pocket-entity";

export type PostedTransaction = Exclude<TransactionRecord, { type: "goal" }>;

interface PocketAdjustment {
  balance: number;
  savings: number;
  balanceWasUnknown?: boolean;
}

export type TransactionAdjustments = Record<string, PocketAdjustment>;

export interface ExpenseFundingWarning {
  pocketId: string;
  date: string;
  amount: number;
  savingsUsed: number;
  goalSavingsUsed: number;
  negativeBalance: number | null;
}

export interface TransactionBalanceState {
  pockets: Record<string, PocketEntity>;
  goals: readonly Goal[];
}

export function applyPostedTransaction(
  state: TransactionBalanceState,
  record: PostedTransaction,
  source: PocketEntity,
  destination?: PocketEntity
) {
  const from = state.pockets[source.id] ?? source;
  const isTransfer = record.type === "transfer";
  if (
    !Number.isSafeInteger(record.amount) ||
    record.amount <= 0 ||
    from.id !== record.pocketId ||
    (isTransfer &&
      (!destination ||
        destination.id !== record.destinationPocketId ||
        from.id === destination.id ||
        !canTransferFromBalance(record.amount, from.balance)))
  )
    return undefined;

  const savingsUsed =
    record.type === "income"
      ? 0
      : getSavingsUsed(record.amount, from.balance, getPocketSavings(from, state.goals).reserved);
  const unlinkedUsed = Math.max(0, Math.min(from.reservedSavings ?? 0, savingsUsed));
  const goalSavingsUsed = savingsUsed - unlinkedUsed;
  if (!canUseGoalSavingsOnDate(state.goals, from.id, goalSavingsUsed, record.date))
    throw new ValidationException("goal-funds-unavailable-on-date");
  const adjustments: TransactionAdjustments = {
    [from.id]: {
      balance: record.type === "income" ? record.amount : -record.amount,
      savings: -unlinkedUsed,
      balanceWasUnknown: from.balance == null,
    },
  };
  const pockets = { ...state.pockets, [from.id]: from };
  if (isTransfer && destination) {
    const to = state.pockets[destination.id] ?? destination;
    pockets[to.id] = to;
    adjustments[to.id] = {
      balance: record.amount,
      savings: unlinkedUsed,
      balanceWasUnknown: to.balance == null,
    };
  }

  return {
    adjustments,
    pockets: adjustPockets({ ...state, pockets }, adjustments),
    goals: applyGoalFundMovement(
      state.goals,
      {
        id: record.id,
        date: record.date,
        amount: goalSavingsUsed,
        fromPocketId: from.id,
        toPocketId: isTransfer ? record.destinationPocketId : undefined,
      },
      getGoalPocketAmountAvailableFrom
    ),
  };
}

export function getExpenseFundingWarning(
  state: TransactionBalanceState,
  record: PostedTransaction,
  confirmed?: ExpenseFundingWarning
): ExpenseFundingWarning | undefined {
  if (record.type !== "expense") return;
  const pocket = getLedgerPocket(state, record.pocketId);
  const { reserved } = getPocketSavings(pocket, state.goals);
  const savingsUsed = getSavingsUsed(record.amount, pocket.balance, reserved);
  const balanceAfter = (pocket.balance ?? 0) - record.amount;
  const negativeBalance = balanceAfter < 0 ? balanceAfter : null;
  if (savingsUsed === 0 && negativeBalance === null) return;

  const goalSavingsUsed = Math.max(0, savingsUsed - (pocket.reservedSavings ?? 0));
  if (
    confirmed?.pocketId === pocket.id &&
    confirmed.amount === record.amount &&
    confirmed.date === record.date &&
    confirmed.savingsUsed === savingsUsed &&
    confirmed.goalSavingsUsed === goalSavingsUsed &&
    confirmed.negativeBalance === negativeBalance
  )
    return;
  return {
    pocketId: pocket.id,
    date: record.date,
    amount: record.amount,
    savingsUsed,
    goalSavingsUsed,
    negativeBalance,
  };
}

export function reversePostedTransaction(
  state: TransactionBalanceState,
  record: PostedTransaction,
  adjustments?: TransactionAdjustments
): TransactionBalanceState {
  // Records created before adjustments were tracked can still reverse their principal and goal movements.
  const original = adjustments ?? {
    [record.pocketId]: {
      balance: record.type === "income" ? record.amount : -record.amount,
      savings: 0,
    },
    ...(record.type === "transfer" && {
      [record.destinationPocketId]: { balance: record.amount, savings: 0 },
    }),
  };
  return {
    pockets: adjustPockets(state, original, true),
    goals: state.goals.map((goal) =>
      !goal.archivedOn && goal.movements?.some(({ id }) => id === record.id)
        ? { ...goal, movements: goal.movements.filter(({ id }) => id !== record.id) }
        : goal
    ),
  };
}

function adjustPockets(
  state: TransactionBalanceState,
  adjustments: TransactionAdjustments,
  reverse = false
) {
  const pockets = { ...state.pockets };
  const sign = reverse ? -1 : 1;
  for (const [id, adjustment] of Object.entries(adjustments)) {
    const pocket = getLedgerPocket(state, id);
    const balance = (pocket.balance ?? 0) + sign * adjustment.balance;
    if (
      !Number.isSafeInteger(balance) ||
      !Number.isSafeInteger((pocket.reservedSavings ?? 0) + sign * adjustment.savings)
    )
      throw new ValidationException("invalid-pocket-balance");
    pockets[id] = {
      ...pocket,
      balance: reverse && adjustment.balanceWasUnknown && balance === 0 ? null : balance,
      reservedSavings: (pocket.reservedSavings ?? 0) + sign * adjustment.savings,
    };
  }
  return pockets;
}

function getLedgerPocket(state: TransactionBalanceState, id: string) {
  const pocket = state.pockets[id];
  if (!pocket) throw new NotFoundException("pocket-unavailable");
  return pocket;
}

export function hasValidTransactionFunding(
  state: TransactionBalanceState,
  records: readonly TransactionRecord[]
) {
  const pocketIds = new Set(records.flatMap(getTransactionPockets).map(([id]) => id));
  return [...pocketIds].every((id) => {
    const pocket = getLedgerPocket(state, id);
    if (
      (pocket.reservedSavings ?? 0) < 0 ||
      state.goals.some((goal) => getGoalPocketAmount(goal, id) < 0)
    )
      return false;
    const { reserved } = getPocketSavings(pocket, state.goals);
    return reserved === 0 || pocket.balance == null || reserved <= pocket.balance;
  });
}
