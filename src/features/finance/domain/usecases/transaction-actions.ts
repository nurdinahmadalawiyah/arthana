import { NotFoundException, ValidationException } from "@/core/errors";
import { isCalendarDate } from "@/core/utils/date";
import {
  getGoalPocketAmount,
  getPocketSavings,
  preservesGoalFundingHistory,
  rescheduleGoalFundMovement,
  type Goal,
} from "@/features/goals/domain/goal";
import {
  getExpenseCategoryForSubcategory,
  getTransactionExpenseSubcategoryId,
  type TransactionRecord,
  type CustomExpenseSubcategories,
} from "@/features/transactions/domain/transactionConfig";
import { canTransferFromBalance } from "@/features/transactions/domain/transactionEntry";
import type { PocketEntity } from "@/features/pockets/domain/entities/pocket-entity";
import type { FinanceWorkspace } from "../entities/finance-state";
import { getGoalBudgetWarning, type GoalBudgetWarning } from "../goal-budget";
import {
  applyPostedTransaction,
  getExpenseFundingWarning,
  hasValidTransactionFunding,
  reversePostedTransaction,
  type ExpenseFundingWarning,
  type PostedTransaction,
} from "../transaction-balances";
import type { FinanceActions, CommitFinance } from "./finance-action-contracts";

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
  if (!state.pockets[source.id] || (destination && !state.pockets[destination.id]))
    throw new NotFoundException("pocket-unavailable");
  if (!isCalendarDate(record.date)) throw new ValidationException("invalid-transaction-date");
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

function validateGoalFundingHistory(previous: readonly Goal[], next: readonly Goal[]) {
  if (previous === next) return;
  for (const [index, goal] of next.entries()) {
    const original = previous[index];
    if (original !== goal && !goal.archivedOn && !preservesGoalFundingHistory(original, goal))
      throw new ValidationException("goal-funds-unavailable-on-date");
  }
}

function removePostedTransactionFunding(
  state: Pick<FinanceWorkspace, "pockets" | "goals" | "transactionAdjustments">,
  record: PostedTransaction
) {
  const { [record.id]: original, ...transactionAdjustments } = state.transactionAdjustments;
  const reversed = reversePostedTransaction(state, record, original);
  for (const [pocketId, adjustment] of Object.entries(original ?? {})) {
    if (!adjustment.balanceWasUnknown) continue;
    const successorId = Object.keys(transactionAdjustments).find(
      (id) => transactionAdjustments[id][pocketId]
    );
    if (!successorId) continue;
    // Carry the unknown opening balance until the last adjustment is removed.
    const successor = transactionAdjustments[successorId];
    transactionAdjustments[successorId] = {
      ...successor,
      [pocketId]: { ...successor[pocketId], balanceWasUnknown: true },
    };
    const pocket = reversed.pockets[pocketId];
    if (pocket.balance === null) reversed.pockets[pocketId] = { ...pocket, balance: 0 };
  }
  return { ...reversed, transactionAdjustments };
}

export function getTransactionEditBase(
  state: Pick<FinanceWorkspace, "pockets" | "goals" | "transactions" | "transactionAdjustments">,
  record: TransactionRecord
) {
  if (record.type === "goal")
    return { ...state, goals: withoutContribution(state.goals, record.id) };
  const posted = state.transactions.find(({ id }) => id === record.id);
  return posted && posted.type !== "goal" ? removePostedTransactionFunding(state, posted) : state;
}

export function createTransactionActions(
  set: CommitFinance,
  getCustomSubcategories: () => CustomExpenseSubcategories
): Pick<
  FinanceActions,
  "recordTransaction" | "recordTransfer" | "editTransaction" | "deleteTransaction"
> {
  return {
    recordTransaction: async (transaction, pocket, confirmedFunding) => {
      let warning: ExpenseFundingWarning | undefined;
      const committed = await set((state) => {
        const categoryId =
          transaction.type === "expense"
            ? getExpenseCategoryForSubcategory(transaction.subcategoryId, getCustomSubcategories())
            : null;
        if (transaction.type === "expense" && !categoryId)
          throw new ValidationException("invalid-expense-category");
        const { id, sequence } = getNextTransactionId(state);
        const record = { ...transaction, id, categoryId };
        const posted = postTransaction(state, record, pocket);
        if (!posted) throw new ValidationException("invalid-transaction-funding");
        warning = getExpenseFundingWarning(state, record, confirmedFunding);
        if (warning) return state;
        return {
          ...posted,
          transactionSequence: sequence + 1,
          transactions: [record, ...state.transactions],
        };
      });
      return warning ?? committed;
    },
    recordTransfer: async (draft, source, destination) => {
      let saved = false;
      const committed = await set((state) => {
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
        if (!posted) throw new ValidationException("invalid-transaction-funding");
        saved = true;
        return {
          ...posted,
          transactionSequence: sequence + 1,
          transactions: [record, ...state.transactions],
        };
      });
      return committed && saved;
    },
    editTransaction: async (record, source, destination, confirmation) => {
      let warning: GoalBudgetWarning | ExpenseFundingWarning | undefined;
      const committed = await set((state) => {
        if (
          !Number.isSafeInteger(record.amount) ||
          record.amount <= 0 ||
          !isCalendarDate(record.date) ||
          !state.pockets[source.id] ||
          record.pocketId !== source.id
        )
          throw new ValidationException("invalid-transaction-edit");

        if (record.type === "goal") {
          const goal = state.goals.find(({ id }) => id === record.goalId);
          const entry = goal?.contributions.find(({ id }) => id === record.id);
          if (!goal || !entry?.pocket) throw new NotFoundException("goal-contribution-unavailable");
          if (goal.archivedOn) throw new ValidationException("goal-archived");
          const base = getTransactionEditBase(state, record);
          const pocket = base.pockets[source.id] ?? source;
          const amountChanged = entry.amount !== record.amount || entry.pocket.id !== source.id;
          if (
            amountChanged &&
            !canTransferFromBalance(record.amount, getPocketSavings(pocket, base.goals).available)
          )
            throw new ValidationException("invalid-transaction-funding");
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
            throw new ValidationException("invalid-transaction-funding");
          validateGoalFundingHistory(state.goals, goals);
          warning = getGoalBudgetWarning(state, record, confirmation?.goalBudget, entry);
          if (warning) return state;
          return { goals, pockets };
        }

        const original = state.transactions.find(({ id }) => id === record.id);
        if (!original) throw new NotFoundException("transaction-unavailable");
        if (original.type !== record.type)
          throw new ValidationException("invalid-transaction-type");
        if (record.type === "expense") {
          const subcategory = getTransactionExpenseSubcategoryId(record);
          const existingSubcategory = getTransactionExpenseSubcategoryId(original);
          if (
            (record.categoryId !== original.categoryId || subcategory !== existingSubcategory) &&
            (!subcategory ||
              getExpenseCategoryForSubcategory(subcategory, getCustomSubcategories()) !==
                record.categoryId)
          )
            throw new ValidationException("invalid-expense-category");
        }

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
                    rescheduleGoalFundMovement(goal, record.id, record.date)
                  ),
          };
        } else {
          const base = getTransactionEditBase(state, original);
          const posted = postTransaction({ ...state, ...base }, record, source, destination);
          if (!posted || !hasValidTransactionFunding(posted, [original, record]))
            throw new ValidationException("invalid-transaction-funding");
          validateGoalFundingHistory(state.goals, posted.goals);
          warning = getExpenseFundingWarning(base, record, confirmation?.expenseFunding);
          if (warning) return state;
          balanceChanges = posted;
        }
        if (sameFunding) validateGoalFundingHistory(state.goals, balanceChanges.goals);
        return {
          ...balanceChanges,
          transactions: state.transactions.map((item) => (item === original ? record : item)),
        };
      });
      return warning ?? committed;
    },
    deleteTransaction: async (id) => {
      let deleted = false;
      const committed = await set((state) => {
        const original = state.transactions.find((record) => record.id === id);
        if (original && original.type !== "goal") {
          const reversed = removePostedTransactionFunding(state, original);
          if (!hasValidTransactionFunding(reversed, [original]))
            throw new ValidationException("invalid-transaction-funding");
          validateGoalFundingHistory(state.goals, reversed.goals);
          deleted = true;
          return {
            ...reversed,
            transactions: state.transactions.filter((record) => record !== original),
          };
        }

        const goal = state.goals.find(({ contributions }) =>
          contributions.some((entry) => entry.id === id)
        );
        if (goal?.archivedOn) throw new ValidationException("goal-archived");
        const entry = goal?.contributions.find((contribution) => contribution.id === id);
        const pocketId = entry?.pocket?.id;
        if (pocketId) {
          const goals = withoutContribution(state.goals, id);
          if (goals.some((goal) => getGoalPocketAmount(goal, pocketId) < 0))
            throw new ValidationException("invalid-transaction-funding");
          validateGoalFundingHistory(state.goals, goals);
          deleted = true;
          return { goals };
        }

        throw new NotFoundException("transaction-unavailable");
      });
      return committed && deleted;
    },
  };
}
