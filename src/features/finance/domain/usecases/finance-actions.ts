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
import {
  getExpenseCategoryForSubcategory,
  type CashflowDraft,
  type CashflowTransaction,
  type CustomExpenseSubcategories,
  type TransactionRecord,
} from "@/features/transactions/domain/transactionConfig";
import { canTransferFromBalance } from "@/features/transactions/domain/transactionEntry";
import type {
  PocketEntity,
  PocketDetailEdits,
} from "@/features/pockets/domain/entities/pocket-entity";
import type { FinanceWorkspace } from "../entities/finance-state";
import {
  applyPostedTransaction,
  hasValidTransactionFunding,
  reversePostedTransaction,
  type PostedTransaction,
} from "../transaction-balances";

type ContributionDraft = Pick<GoalContribution, "amount" | "date" | "timeLabel" | "note">;

export interface FinanceActions {
  updatePocket: (id: string, edits: PocketDetailEdits) => boolean;
  recordTransaction: (transaction: CashflowDraft, pocket: PocketEntity) => boolean;
  recordTransfer: (
    draft: Pick<CashflowTransaction, "title" | "note" | "amount" | "date" | "timeLabel">,
    source: PocketEntity,
    destination: PocketEntity
  ) => boolean;
  editTransaction: (
    record: TransactionRecord,
    source: PocketEntity,
    destination?: PocketEntity
  ) => boolean;
  deleteTransaction: (id: string) => boolean;
  updateCategoryAllocation: (id: string, amount: number) => void;
  createGoal: (settings: GoalSettings) => boolean;
  updateGoal: (id: string, settings: GoalSettings) => boolean;
  removeGoal: (id: string) => boolean;
  recordContribution: (goalId: string, draft: ContributionDraft, pocket: PocketEntity) => boolean;
}

function getNextTransactionId(state: FinanceWorkspace) {
  let sequence = state.transactionSequence;
  while (state.transactions.some(({ id }) => id === `recorded-${sequence}`)) sequence++;
  return { id: `recorded-${sequence}`, sequence };
}

function postTransaction(
  state: FinanceWorkspace,
  record: PostedTransaction,
  source: PocketEntity,
  destination?: PocketEntity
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
  state: Pick<FinanceWorkspace, "pockets" | "goals" | "transactions" | "transactionAdjustments">,
  record: TransactionRecord
) {
  if (record.type === "goal")
    return { ...state, goals: withoutContribution(state.goals, record.id) };
  const posted = state.transactions.find(({ id }) => id === record.id);
  return posted && posted.type !== "goal"
    ? reversePostedTransaction(state, posted, state.transactionAdjustments[posted.id])
    : state;
}

type CommitFinance = (update: (state: FinanceWorkspace) => Partial<FinanceWorkspace>) => boolean;

export function createFinanceActions(
  set: CommitFinance,
  getCustomSubcategories: () => CustomExpenseSubcategories
): FinanceActions {
  return {
    updatePocket: (id, values) =>
      set((state) => {
        const { goals, goalSequence, pockets } = state;
        if (
          !pockets[id] ||
          (values.balance != null &&
            (!Number.isSafeInteger(values.balance) || values.balance < 0)) ||
          (values.name !== undefined && !values.name.trim()) ||
          (values.categoryIds && !values.categoryIds.length)
        )
          return state;
        const pocket = { ...pockets[id], ...values };
        if (values.balance == null) return { pockets: { ...pockets, [id]: pocket } };
        const { linked, reserved } = getPocketSavings(pocket, goals);
        const excess = Math.max(0, reserved - Math.max(0, values.balance));
        const unlinked = reserved - linked;
        const releasedFromGoals = Math.max(0, excess - unlinked);
        return {
          pockets: {
            ...pockets,
            [id]: { ...pocket, reservedSavings: Math.max(0, unlinked - excess) },
          },
          goals: applyGoalFundMovement(goals, {
            id: `balance-${goalSequence}`,
            amount: releasedFromGoals,
            date: getGoalDate(),
            fromPocketId: id,
          }),
          goalSequence: goalSequence + 1,
        };
      }),
    recordTransaction: (transaction, pocket) => {
      let saved = false;
      const committed = set((state) => {
        const categoryId =
          transaction.type === "expense"
            ? getExpenseCategoryForSubcategory(transaction.subcategoryId, getCustomSubcategories())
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
      return committed && saved;
    },
    recordTransfer: (draft, source, destination) => {
      let saved = false;
      const committed = set((state) => {
        const { id, sequence } = getNextTransactionId(state);
        const record: PostedTransaction = {
          ...draft,
          id,
          type: "transfer",
          pocketId: source.id,
          pocketLabel: state.pockets[source.id]?.name ?? source.name,
          destinationPocketId: destination.id,
          destinationPocketLabel: state.pockets[destination.id]?.name ?? destination.name,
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
      return committed && saved;
    },
    editTransaction: (record, source, destination) => {
      let saved = false;
      const committed = set((state) => {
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
          const pocket = base.pockets[source.id] ?? source;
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
          const pockets = { ...state.pockets, [source.id]: pocket };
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
        if (!original) return state;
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
                            movement.id === record.id
                              ? { ...movement, date: record.date }
                              : movement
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
      return committed && saved;
    },
    deleteTransaction: (id) => {
      let deleted = false;
      const committed = set((state) => {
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

        return state;
      });
      return committed && deleted;
    },
    updateCategoryAllocation: (id, amount) =>
      set(({ categoryAllocations }) => ({
        categoryAllocations: { ...categoryAllocations, [id]: amount },
      })),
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
      const committed = set((state) => {
        const current = state.pockets[pocket.id] ?? pocket;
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
          pockets: { ...state.pockets, [pocket.id]: current },
          goalSequence: state.goalSequence + 1,
          goals: state.goals.map((item) =>
            item === goal ? { ...goal, contributions: [entry, ...goal.contributions] } : item
          ),
        };
      });
      return committed && recorded;
    },
  };
}
