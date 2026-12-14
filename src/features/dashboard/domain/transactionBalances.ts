import {
  applyGoalFundMovement,
  getGoalPocketAmount,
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
import {
  getDemoPocketSummary,
  type CategorySubPocket,
  type PocketDetailEdits,
} from "./categoryDetailConfig";

export type PostedTransaction = Exclude<TransactionRecord, { type: "goal" }>;

interface PocketAdjustment {
  balance: number;
  savings: number;
  balanceWasUnknown?: boolean;
}

export type TransactionAdjustments = Record<string, PocketAdjustment>;

export interface TransactionBalanceState {
  edits: Record<string, PocketDetailEdits>;
  pockets: Record<string, CategorySubPocket>;
  goals: readonly Goal[];
}

export function applyPostedTransaction(
  state: TransactionBalanceState,
  record: PostedTransaction,
  source: CategorySubPocket,
  destination?: CategorySubPocket
) {
  const from = { ...source, ...state.edits[source.id] };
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
  const adjustments: TransactionAdjustments = {
    [from.id]: {
      balance: record.type === "income" ? record.amount : -record.amount,
      savings: -unlinkedUsed,
      balanceWasUnknown: from.balance == null,
    },
  };
  const pockets = { ...state.pockets, [from.id]: source };
  if (isTransfer && destination) {
    const to = { ...destination, ...state.edits[destination.id] };
    pockets[to.id] = destination;
    adjustments[to.id] = {
      balance: record.amount,
      savings: unlinkedUsed,
      balanceWasUnknown: to.balance == null,
    };
  }

  return {
    adjustments,
    pockets,
    edits: adjustPockets({ ...state, pockets }, adjustments),
    goals: applyGoalFundMovement(state.goals, {
      id: record.id,
      date: record.date,
      amount: savingsUsed - unlinkedUsed,
      fromPocketId: from.id,
      toPocketId: isTransfer ? record.destinationPocketId : undefined,
    }),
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
    pockets: state.pockets,
    edits: adjustPockets(state, original, true),
    goals: state.goals.map((goal) =>
      goal.movements?.some(({ id }) => id === record.id)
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
  const edits = { ...state.edits };
  const sign = reverse ? -1 : 1;
  for (const [id, adjustment] of Object.entries(adjustments)) {
    const pocket = getLedgerPocket(state, id);
    const balance = (pocket.balance ?? 0) + sign * adjustment.balance;
    edits[id] = {
      ...edits[id],
      balance: reverse && adjustment.balanceWasUnknown && balance === 0 ? null : balance,
      reservedSavings: (pocket.reservedSavings ?? 0) + sign * adjustment.savings,
    };
  }
  return edits;
}

function getLedgerPocket(state: TransactionBalanceState, id: string) {
  return { ...getDemoPocketSummary(id)?.pocket, ...state.pockets[id], ...state.edits[id], id };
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
