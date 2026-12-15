import { create } from "zustand";
import {
  applyGoalFundMovement,
  getGoalDate,
  getGoalPocketAmount,
  getPocketSavings,
  getSavedAmount,
  type Goal,
  type GoalContribution,
  type GoalSettings,
} from "@/features/goals/domain/goal";
import { createPreviewGoals } from "@/features/goals/presentation/store/goal-preview-fixtures";
import {
  getExpenseCategoryForSubcategory,
  type CashflowDraft,
  type CashflowTransaction,
  type TransactionRecord,
} from "@/features/transactions/domain/transactionConfig";
import { canTransferFromBalance } from "@/features/transactions/domain/transactionEntry";
import {
  getPreviewSampleRecords,
  type SampleTransactionChanges,
} from "@/features/transactions/domain/transactionMocks";
import { useExpenseSubcategoryStore } from "@/features/transactions/presentation/store/expenseSubcategoryStore";
import {
  getDemoPocketSummary,
  type CategorySubPocket,
  type PocketDetailEdits,
} from "../../domain/categoryDetailConfig";
import {
  applyPostedTransaction,
  hasValidTransactionFunding,
  reversePostedTransaction,
  type PostedTransaction,
  type TransactionAdjustments,
} from "../../domain/transactionBalances";

type ContributionDraft = Pick<GoalContribution, "amount" | "date" | "timeLabel" | "note">;

interface PocketPreviewState {
  pockets: Record<string, CategorySubPocket>;
  showPocket: (pocket: CategorySubPocket) => void;
  edits: Record<string, PocketDetailEdits>;
  updatePocket: (id: string, edits: PocketDetailEdits) => void;
  transactions: TransactionRecord[];
  transactionSequence: number;
  transactionAdjustments: Record<string, TransactionAdjustments>;
  sampleChanges: SampleTransactionChanges;
  recordTransaction: (transaction: CashflowDraft, pocket: CategorySubPocket) => boolean;
  recordTransfer: (
    draft: Pick<CashflowTransaction, "title" | "note" | "amount" | "date" | "timeLabel">,
    source: CategorySubPocket,
    destination: CategorySubPocket
  ) => boolean;
  editTransaction: (
    record: TransactionRecord,
    source: CategorySubPocket,
    destination?: CategorySubPocket
  ) => boolean;
  deleteTransaction: (id: string) => boolean;
  categoryAllocations: Partial<Record<string, number>>;
  updateCategoryAllocation: (id: string, amount: number) => void;
  goals: readonly Goal[];
  goalSequence: number;
  createGoal: (settings: GoalSettings) => void;
  updateGoal: (id: string, settings: GoalSettings) => void;
  removeGoal: (id: string) => void;
  recordContribution: (
    goalId: string,
    draft: ContributionDraft,
    pocket: CategorySubPocket
  ) => boolean;
}

function getNextTransactionId(state: PocketPreviewState) {
  let sequence = state.transactionSequence;
  while (state.transactions.some(({ id }) => id === `recorded-${sequence}`)) sequence++;
  return { id: `recorded-${sequence}`, sequence };
}

function postTransaction(
  state: PocketPreviewState,
  record: PostedTransaction,
  source: CategorySubPocket,
  destination?: CategorySubPocket
) {
  const posted = applyPostedTransaction(state, record, source, destination);
  if (!posted) return undefined;
  const { adjustments, ...balances } = posted;
  return {
    ...balances,
    transactionAdjustments: { ...state.transactionAdjustments, [record.id]: adjustments },
  };
}

function withoutContribution(goals: readonly Goal[], contributionId: string) {
  return goals.map((goal) =>
    goal.contributions.some(({ id }) => id === contributionId)
      ? { ...goal, contributions: goal.contributions.filter(({ id }) => id !== contributionId) }
      : goal
  );
}

export function getTransactionEditBase(
  state: Pick<
    PocketPreviewState,
    "edits" | "pockets" | "goals" | "transactions" | "transactionAdjustments"
  >,
  record: TransactionRecord
) {
  if (record.type === "goal")
    return { ...state, goals: withoutContribution(state.goals, record.id) };
  const posted = state.transactions.find(({ id }) => id === record.id);
  return posted && posted.type !== "goal"
    ? reversePostedTransaction(state, posted, state.transactionAdjustments[posted.id])
    : state;
}

export const usePocketPreviewStore = create<PocketPreviewState>((set) => ({
  pockets: {},
  showPocket: (pocket) => set(({ pockets }) => ({ pockets: { ...pockets, [pocket.id]: pocket } })),
  edits: {},
  updatePocket: (id, values) =>
    set(({ edits, goals, goalSequence, pockets }) => {
      const next = { ...edits[id], ...values };
      if (values.balance == null) return { edits: { ...edits, [id]: next } };

      const pocket = { ...getDemoPocketSummary(id)?.pocket, ...pockets[id], ...next, id };
      const { linked, reserved } = getPocketSavings(pocket, goals);
      const excess = Math.max(0, reserved - Math.max(0, values.balance));
      const unlinked = reserved - linked;
      const releasedFromGoals = Math.max(0, excess - unlinked);
      return {
        edits: { ...edits, [id]: { ...next, reservedSavings: Math.max(0, unlinked - excess) } },
        goals: applyGoalFundMovement(goals, {
          id: `balance-${goalSequence}`,
          amount: releasedFromGoals,
          date: getGoalDate(),
          fromPocketId: id,
        }),
        goalSequence: goalSequence + 1,
      };
    }),
  transactions: [],
  transactionSequence: 1,
  transactionAdjustments: {},
  sampleChanges: {},
  recordTransaction: (transaction, pocket) => {
    let saved = false;
    set((state) => {
      const categoryId =
        transaction.type === "expense"
          ? getExpenseCategoryForSubcategory(
              transaction.subcategoryId,
              useExpenseSubcategoryStore.getState().customSubcategories
            )
          : null;
      if (transaction.type === "expense" && !categoryId) return state;
      const { id, sequence } = getNextTransactionId(state);
      const record = { ...transaction, id, categoryId };
      const posted = postTransaction(state, record, pocket);
      if (!posted) return state;
      saved = true;
      return {
        ...posted,
        transactionSequence: sequence + 1,
        transactions: [record, ...state.transactions],
      };
    });
    return saved;
  },
  recordTransfer: (draft, source, destination) => {
    let saved = false;
    set((state) => {
      const { id, sequence } = getNextTransactionId(state);
      const record: PostedTransaction = {
        ...draft,
        id,
        type: "transfer",
        pocketId: source.id,
        pocketLabel: state.edits[source.id]?.name ?? source.name,
        destinationPocketId: destination.id,
        destinationPocketLabel: state.edits[destination.id]?.name ?? destination.name,
        categoryId: null,
        isImpulsive: false,
        iconName: "transfer",
      };
      const posted = postTransaction(state, record, source, destination);
      if (!posted) return state;
      saved = true;
      return {
        ...posted,
        transactionSequence: sequence + 1,
        transactions: [record, ...state.transactions],
      };
    });
    return saved;
  },
  editTransaction: (record, source, destination) => {
    let saved = false;
    set((state) => {
      if (
        !Number.isSafeInteger(record.amount) ||
        record.amount <= 0 ||
        record.pocketId !== source.id
      )
        return state;

      if (record.type === "goal") {
        const goal = state.goals.find(({ id }) => id === record.goalId);
        const entry = goal?.contributions.find(({ id }) => id === record.id);
        if (!goal || !entry?.pocket) return state;
        const base = getTransactionEditBase(state, record);
        const pocket = { ...source, ...base.edits[source.id] };
        const amountChanged = entry.amount !== record.amount || entry.pocket.id !== source.id;
        if (
          amountChanged &&
          !canTransferFromBalance(record.amount, getPocketSavings(pocket, base.goals).available)
        )
          return state;
        const goals = state.goals.map((item) =>
          item !== goal
            ? item
            : {
                ...goal,
                contributions: goal.contributions.map((existing) =>
                  existing !== entry
                    ? existing
                    : {
                        ...entry,
                        amount: record.amount,
                        date: record.date,
                        note: record.note,
                        pocket: { id: source.id, name: pocket.name },
                      }
                ),
              }
        );
        const pockets = { ...state.pockets, [source.id]: source };
        const affected = { ...record, pocketId: entry.pocket.id };
        if (
          amountChanged &&
          !hasValidTransactionFunding({ ...state, pockets, goals }, [record, affected])
        )
          return state;
        saved = true;
        return { goals, pockets };
      }

      const original = state.transactions.find(({ id }) => id === record.id);
      if (!original) {
        const sample = getPreviewSampleRecords(
          state.sampleChanges,
          Object.values(state.pockets)
        ).find(({ id }) => id === record.id);
        if (!sample || sample.type !== record.type) return state;
        saved = true;
        return { sampleChanges: { ...state.sampleChanges, [record.id]: record } };
      }
      if (original.type !== record.type) return state;

      const sameFunding =
        original.amount === record.amount &&
        original.pocketId === record.pocketId &&
        (original.type !== "transfer" ||
          (record.type === "transfer" &&
            original.destinationPocketId === record.destinationPocketId));
      let balanceChanges;
      if (sameFunding) {
        balanceChanges = {
          goals:
            original.date === record.date
              ? state.goals
              : state.goals.map((goal) =>
                  goal.movements?.some(({ id }) => id === record.id)
                    ? {
                        ...goal,
                        movements: goal.movements.map((movement) =>
                          movement.id === record.id ? { ...movement, date: record.date } : movement
                        ),
                      }
                    : goal
                ),
        };
      } else {
        const base = getTransactionEditBase(state, original);
        const posted = postTransaction({ ...state, ...base }, record, source, destination);
        if (!posted || !hasValidTransactionFunding(posted, [original, record])) return state;
        balanceChanges = posted;
      }
      saved = true;
      return {
        ...balanceChanges,
        transactions: state.transactions.map((item) => (item === original ? record : item)),
      };
    });
    return saved;
  },
  deleteTransaction: (id) => {
    let deleted = false;
    set((state) => {
      const original = state.transactions.find((record) => record.id === id);
      if (original && original.type !== "goal") {
        const reversed = reversePostedTransaction(
          state,
          original,
          state.transactionAdjustments[id]
        );
        if (!hasValidTransactionFunding(reversed, [original])) return state;
        const transactionAdjustments = { ...state.transactionAdjustments };
        delete transactionAdjustments[id];
        deleted = true;
        return {
          ...reversed,
          transactionAdjustments,
          transactions: state.transactions.filter((record) => record !== original),
        };
      }

      const entry = state.goals
        .flatMap((goal) => goal.contributions)
        .find((contribution) => contribution.id === id);
      const pocketId = entry?.pocket?.id;
      if (pocketId) {
        const goals = withoutContribution(state.goals, id);
        if (goals.some((goal) => getGoalPocketAmount(goal, pocketId) < 0)) return state;
        deleted = true;
        return { goals };
      }

      const exists = getPreviewSampleRecords(
        state.sampleChanges,
        Object.values(state.pockets)
      ).some((record) => record.id === id);
      if (!exists) return state;
      deleted = true;
      return { sampleChanges: { ...state.sampleChanges, [id]: null } };
    });
    return deleted;
  },
  categoryAllocations: {},
  updateCategoryAllocation: (id, amount) =>
    set(({ categoryAllocations }) => ({
      categoryAllocations: { ...categoryAllocations, [id]: amount },
    })),
  goals: createPreviewGoals(),
  goalSequence: 1,
  createGoal: (settings) =>
    set(({ goals, goalSequence }) => ({
      goals: [{ ...settings, id: `goal-${goalSequence}`, contributions: [] }, ...goals],
      goalSequence: goalSequence + 1,
    })),
  updateGoal: (id, settings) =>
    set(({ goals }) => ({
      goals: goals.map((goal) => (goal.id === id ? { ...goal, ...settings } : goal)),
    })),
  removeGoal: (id) => set(({ goals }) => ({ goals: goals.filter((goal) => goal.id !== id) })),
  recordContribution: (goalId, draft, pocket) => {
    let recorded = false;
    set((state) => {
      const current = { ...pocket, ...state.edits[pocket.id] };
      const goal = state.goals.find(({ id }) => id === goalId);
      const { available } = getPocketSavings(current, state.goals);
      if (
        !goal ||
        getSavedAmount(goal) >= goal.targetAmount ||
        !canTransferFromBalance(draft.amount, available)
      ) {
        return state;
      }

      recorded = true;
      const entry: GoalContribution = {
        ...draft,
        id: `contribution-${state.goalSequence}`,
        pocket: { id: current.id, name: current.name },
      };
      return {
        pockets: { ...state.pockets, [pocket.id]: pocket },
        goalSequence: state.goalSequence + 1,
        goals: state.goals.map((item) =>
          item === goal ? { ...goal, contributions: [entry, ...goal.contributions] } : item
        ),
      };
    });
    return recorded;
  },
}));
