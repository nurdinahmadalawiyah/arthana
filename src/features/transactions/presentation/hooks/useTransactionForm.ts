import { evaluateTransactionDraft } from "../../domain/transaction-draft";
import { useRef, useState } from "react";
import { Keyboard } from "react-native";
import { usePreventRemove, useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { toLocalTimeLabel } from "@/core/utils/date";
import { formatRupiahDisplay } from "@/core/utils/currency";
import { BUDGET_CATEGORY_CATALOG } from "@/core/utils/budget-category-catalog";
import { useBudgetPeriodMethod } from "@/features/budget/presentation/hooks/useBudgetPeriodMethod";
import { getBudgetBucketLabelKey } from "@/features/budget/presentation/utils/budget-bucket-label";
import { useAllPockets } from "@/features/pockets/presentation/hooks/useAllPockets";
import { useFinanceStore } from "@/features/finance/presentation";
import type { GoalBudgetWarning } from "@/features/finance/domain/goal-budget";
import type { ExpenseFundingWarning } from "@/features/finance/domain/transaction-balances";
import { getTransactionEditBase } from "@/features/finance/domain/usecases/finance-actions";
import { getSavedAmount } from "@/features/goals/domain/goal";
import { useArthanaAmountKeypad } from "@/shared/hooks/useArthanaAmountKeypad";
import {
  getTransactionExpenseSubcategoryId,
  isBuiltinExpenseSubcategory,
  type SelectableExpenseSubcategory,
  type TransactionRecord,
  type TransactionType,
} from "../../domain/transactionConfig";
import { getLocalTransactionDate } from "../../domain/transactionEntry";
import { getExpenseSubcategoryIcon } from "../expenseSubcategoryIcons";
import { useExpenseSubcategories } from "./useExpenseSubcategories";

export interface TransactionFormInput {
  initialPocketId?: string;
  initialType?: TransactionType;
  transaction?: TransactionRecord;
}

export function useTransactionForm({
  initialPocketId,
  initialType = "expense",
  transaction,
}: TransactionFormInput) {
  const { t } = useTranslation();
  const router = useRouter();
  const didSave = useRef(false);
  const { pockets, isLoading, hasLoadError, retry } = useAllPockets();
  const { customSubcategories, getLabel } = useExpenseSubcategories();
  const transactions = useFinanceStore((state) => state.transactions);
  const knownPockets = useFinanceStore((state) => state.pockets);
  const transactionAdjustments = useFinanceStore((state) => state.transactionAdjustments);
  const recordTransaction = useFinanceStore((state) => state.recordTransaction);
  const recordTransfer = useFinanceStore((state) => state.recordTransfer);
  const goals = useFinanceStore((state) => state.goals);
  const recordContribution = useFinanceStore((state) => state.recordContribution);
  const editTransaction = useFinanceStore((state) => state.editTransaction);

  const today = getLocalTransactionDate(new Date());
  const [initialDate] = useState(transaction?.date ?? today);
  const initialDestinationId =
    transaction?.type === "transfer" ? transaction.destinationPocketId : null;
  const initialGoalId = transaction?.type === "goal" ? transaction.goalId : null;
  const initialSubcategoryId = transaction
    ? (getTransactionExpenseSubcategoryId(transaction) ?? null)
    : null;
  const [initialNote] = useState(() => {
    if (!transaction) return "";
    if (transaction.note !== undefined) return transaction.note;
    const defaultTitle = initialSubcategoryId
      ? getLabel(initialSubcategoryId)
      : transaction.type === "goal"
        ? transaction.goalName
        : t(`transactions.summary.${transaction.type}`);
    return transaction.title === defaultTitle ? "" : transaction.title;
  });
  const [type, setType] = useState(initialType);
  const [pocketId, setPocketId] = useState<string | null>(initialPocketId ?? null);
  const [destinationId, setDestinationId] = useState(initialDestinationId);
  const [goalId, setGoalId] = useState(initialGoalId);
  const [date, setDate] = useState(initialDate);
  const month = date.slice(0, 7);
  const budgetMethod = useBudgetPeriodMethod(month);
  const allocations = useFinanceStore((state) => state.budgetPeriods[month]?.allocations);
  const [subcategoryId, setSubcategoryId] = useState<SelectableExpenseSubcategory | null>(
    initialSubcategoryId
  );
  const [note, setNote] = useState(initialNote);
  const [isCategorySheetOpen, setIsCategorySheetOpen] = useState(false);
  const [impulsiveOverride, setImpulsiveOverride] = useState<boolean | null>(null);
  const [expenseWarning, setExpenseWarning] = useState<ExpenseFundingWarning>();
  const [budgetWarning, setBudgetWarning] = useState<GoalBudgetWarning>();
  const [discardAction, setDiscardAction] = useState<() => void>();
  const [leaving, setLeaving] = useState(false);
  const [hasSaveError, setHasSaveError] = useState(false);
  const {
    amount,
    field: amountField,
    close: closeKeypad,
    keypad,
  } = useArthanaAmountKeypad(transaction?.amount);

  const isExpense = type === "expense";
  const isTransfer = type === "transfer";
  const isGoal = type === "goal";
  const currencyPrefix = t("transactions.currency_prefix");
  const editingSample =
    transaction && !isGoal && !transactions.some(({ id }) => id === transaction.id);
  const base = transaction
    ? getTransactionEditBase(
        { pockets: knownPockets, goals, transactions, transactionAdjustments },
        transaction
      )
    : { pockets: knownPockets, goals };
  const formPockets = [...pockets];
  for (const id of [initialPocketId, initialDestinationId]) {
    if (id && knownPockets[id] && !pockets.some((pocket) => pocket.id === id))
      formPockets.push(knownPockets[id]);
  }
  const availablePockets = formPockets.map((pocket) => base.pockets[pocket.id] ?? pocket);
  const pocket = availablePockets.find(({ id }) => id === pocketId);
  const destination = availablePockets.find(({ id }) => id === destinationId && id !== pocketId);
  const availableGoals = goals.filter((goal) => !goal.archivedOn);
  const activeGoals = availableGoals.filter((goal) => getSavedAmount(goal) < goal.targetAmount);
  const selectedGoal = (transaction ? availableGoals : activeGoals).find(
    (goal) => goal.id === goalId
  );
  const {
    missingBudget,
    unbudgetedPastExpense,
    sameFunding,
    pocketSavings,
    goalExcess,
    categoryId,
    categoryLimit,
    overLimit,
    historicalSavingsUnavailable,
    transferSavings,
    canSave,
  } = evaluateTransactionDraft({
    type,
    amount,
    date,
    today,
    pocket,
    destination,
    selectedGoal,
    baseGoals: base.goals,
    goals,
    subcategoryId,
    customSubcategories,
    transactions,
    allocations: allocations ?? {},
    transaction,
    pocketId,
    destinationId,
    initialDestinationId,
    editingSample: Boolean(editingSample),
  });
  const subcategoryLabel = subcategoryId
    ? getLabel(subcategoryId)
    : t("transactions.add.expense_category_placeholder");
  const subcategoryIcon = subcategoryId
    ? getExpenseSubcategoryIcon(subcategoryId, customSubcategories)
    : "grid";
  const categoryLabel = categoryId
    ? t(getBudgetBucketLabelKey(budgetMethod, categoryId))
    : undefined;
  const categorySummary =
    categoryLabel && categoryLimit !== undefined
      ? t("transactions.add.category_limit", {
          category: categoryLabel,
          amount: formatRupiahDisplay(categoryLimit, currencyPrefix),
        })
      : categoryLabel;
  const budgetInputsChanged =
    !transaction ||
    amount !== transaction.amount ||
    date !== transaction.date ||
    categoryId !== transaction.categoryId;
  const automaticImpulsive = Boolean(
    transaction?.isImpulsive || (budgetInputsChanged && overLimit)
  );
  const isImpulsive = isExpense && (impulsiveOverride ?? automaticImpulsive);
  const hasUnsavedChanges =
    amount !== (transaction?.amount ?? null) ||
    note !== initialNote ||
    type !== initialType ||
    pocketId !== (initialPocketId ?? null) ||
    destinationId !== initialDestinationId ||
    goalId !== initialGoalId ||
    subcategoryId !== initialSubcategoryId ||
    date !== initialDate ||
    isImpulsive !== (transaction?.isImpulsive ?? overLimit);
  const amountLabel = t("transactions.add.amount");
  const pocketLabel = t(
    type === "income" ? "transactions.add.destination_pocket" : "transactions.add.source_pocket"
  );
  function dismissInputs() {
    Keyboard.dismiss();
    closeKeypad();
    setHasSaveError(false);
  }

  function changeType(value: TransactionType) {
    dismissInputs();
    setType(value);
  }

  const disablePrevention = usePreventRemove(
    !leaving && (hasUnsavedChanges || !!keypad),
    ({ repeat }) => {
      if (didSave.current) return;
      if (keypad) {
        closeKeypad();
        return;
      }
      Keyboard.dismiss();
      setDiscardAction(() => repeat);
    }
  );

  function goBack() {
    Keyboard.dismiss();
    if (router.canGoBack()) router.back();
    else if (transaction)
      router.replace({ pathname: "/transaction/[id]", params: { id: transaction.id } });
    else router.replace("/(tabs)/transactions");
  }

  async function save(confirmation?: {
    expenseFunding?: ExpenseFundingWarning;
    goalBudget?: GoalBudgetWarning;
  }) {
    if (didSave.current || !canSave || !pocket || amount === null) return;
    const source = formPockets.find(({ id }) => id === pocket.id);
    const target = formPockets.find(({ id }) => id === destination?.id);
    if (!source) return;
    const expense =
      type === "expense" && subcategoryId ? { type, subcategoryId, isImpulsive } : null;
    Keyboard.dismiss();
    didSave.current = true;
    const now = new Date();
    const draft = {
      amount,
      note: note.trim(),
      title:
        note.trim() ||
        (expense && getLabel(expense.subcategoryId)) ||
        t(`transactions.summary.${type}`),
      date,
      timeLabel: transaction?.timeLabel ?? toLocalTimeLabel(now),
    };
    let saved: boolean | GoalBudgetWarning | ExpenseFundingWarning = false;
    if (transaction) {
      const updated = { ...transaction, ...draft, pocketId: pocket.id, pocketLabel: pocket.name };
      if (updated.type === "transfer" && destination && target) {
        saved = await editTransaction(
          {
            ...updated,
            destinationPocketId: destination.id,
            destinationPocketLabel: destination.name,
          },
          source,
          target
        );
      } else if (updated.type === "goal") {
        saved = await editTransaction(
          { ...updated, title: draft.note || updated.goalName },
          source,
          undefined,
          confirmation
        );
      } else if (updated.type === "income" || updated.type === "expense") {
        saved = await editTransaction(
          {
            ...updated,
            categoryId,
            subcategoryId: subcategoryId ?? undefined,
            isImpulsive,
            iconName:
              subcategoryId && subcategoryId !== initialSubcategoryId
                ? subcategoryIcon
                : updated.iconName,
          },
          source,
          undefined,
          confirmation
        );
      }
    } else if (type === "goal") {
      saved =
        !!selectedGoal &&
        (await recordContribution(
          selectedGoal.id,
          {
            amount,
            date,
            note: draft.note,
            timeLabel: draft.timeLabel,
          },
          source,
          confirmation?.goalBudget
        ));
    } else if (type === "transfer") {
      saved = !!target && (await recordTransfer(draft, source, target));
    } else if (type === "income" || expense) {
      saved = await recordTransaction(
        {
          ...draft,
          ...(expense ?? { type: "income", isImpulsive: false }),
          pocketId: pocket.id,
          pocketLabel: pocket.name,
          iconName:
            expense && !isBuiltinExpenseSubcategory(expense.subcategoryId)
              ? subcategoryIcon
              : categoryId
                ? BUDGET_CATEGORY_CATALOG[categoryId].iconName
                : "wallet",
        },
        source,
        confirmation?.expenseFunding
      );
    }
    if (saved !== true) {
      didSave.current = false;
      setHasSaveError(saved === false);
      if (saved) {
        closeKeypad();
        if ("pocketId" in saved) setExpenseWarning(saved);
        else setBudgetWarning(saved);
      }
      return;
    }
    setLeaving(true);
    disablePrevention();
    goBack();
  }

  return {
    isLoading,
    hasLoadError,
    retry,
    today,
    type,
    pocketId,
    setPocketId,
    destinationId,
    setDestinationId,
    setGoalId,
    date,
    setDate,
    budgetMethod,
    subcategoryId,
    setSubcategoryId,
    note,
    setNote,
    isCategorySheetOpen,
    setIsCategorySheetOpen,
    setImpulsiveOverride,
    expenseWarning,
    setExpenseWarning,
    budgetWarning,
    setBudgetWarning,
    discardAction,
    setDiscardAction,
    leaving,
    setLeaving,
    hasSaveError,
    setHasSaveError,
    amount,
    amountField,
    closeKeypad,
    keypad,
    isExpense,
    isTransfer,
    isGoal,
    currencyPrefix,
    base,
    availablePockets,
    pocket,
    destination,
    activeGoals,
    selectedGoal,
    pocketSavings,
    goalExcess,
    subcategoryLabel,
    subcategoryIcon,
    categorySummary,
    missingBudget,
    unbudgetedPastExpense,
    overLimit,
    isImpulsive,
    hasUnsavedChanges,
    sameFunding,
    historicalSavingsUnavailable,
    transferSavings,
    canSave,
    amountLabel,
    pocketLabel,
    dismissInputs,
    changeType,
    goBack,
    save,
  };
}
