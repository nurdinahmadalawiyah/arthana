import { useRef, useState } from "react";
import { Keyboard } from "react-native";
import { usePreventRemove, useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { formatRupiahDisplay } from "@/core/utils/currency";
import { BUDGET_CATEGORY_CATALOG } from "@/core/utils/budget-category-catalog";
import { useAllPockets } from "@/features/pockets/presentation/hooks/useAllPockets";
import { useFinanceStore } from "@/features/finance/presentation/store/finance-store";
import { getTransactionEditBase } from "@/features/finance/domain/usecases/finance-actions";
import { getPocketSavings, getSavedAmount } from "@/features/goals/domain/goal";
import { useArthanaAmountKeypad } from "@/shared/hooks/useArthanaAmountKeypad";
import {
  getExpenseCategoryForSubcategory,
  getTransactionExpenseSubcategoryId,
  type SelectableExpenseSubcategory,
  type TransactionRecord,
  type TransactionType,
} from "../../domain/transactionConfig";
import {
  canTransferFromBalance,
  getLocalTransactionDate,
  getPreviewSpending,
  getSavingsUsed,
} from "../../domain/transactionEntry";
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
  const allocations = useFinanceStore((state) => state.categoryAllocations);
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
  const [subcategoryId, setSubcategoryId] = useState<SelectableExpenseSubcategory | null>(
    initialSubcategoryId
  );
  const [note, setNote] = useState(initialNote);
  const [isCategorySheetOpen, setIsCategorySheetOpen] = useState(false);
  const [impulsiveOverride, setImpulsiveOverride] = useState<boolean | null>(
    transaction?.isImpulsive ?? null
  );
  const [isConfirmingSavings, setIsConfirmingSavings] = useState(false);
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
  const activeGoals = goals.filter((goal) => getSavedAmount(goal) < goal.targetAmount);
  const selectedGoal = (transaction ? goals : activeGoals).find((goal) => goal.id === goalId);
  const pocketSavings = pocket ? getPocketSavings(pocket, base.goals) : undefined;
  const goalExcess =
    pocketSavings?.available == null ? 0 : Math.max(0, (amount ?? 0) - pocketSavings.available);
  const categoryId = isExpense
    ? ((subcategoryId
        ? getExpenseCategoryForSubcategory(subcategoryId, customSubcategories)
        : null) ??
      transaction?.categoryId ??
      null)
    : null;
  const limits = getPreviewSpending(
    transaction ? transactions.filter(({ id }) => id !== transaction.id) : transactions,
    allocations,
    date
  );
  const categoryLimit = categoryId ? limits.remainingByCategory[categoryId] : undefined;
  const subcategoryLabel = subcategoryId
    ? getLabel(subcategoryId)
    : t("transactions.add.expense_category_placeholder");
  const categorySummary =
    categoryId && categoryLimit !== undefined
      ? t("transactions.add.category_limit", {
          category: t(`transactions.filters.categories.${categoryId}`),
          amount: formatRupiahDisplay(categoryLimit, currencyPrefix),
        })
      : undefined;
  const overLimit =
    isExpense &&
    amount !== null &&
    amount > 0 &&
    (amount > limits.dailyRemaining || (categoryLimit !== undefined && amount > categoryLimit));
  const isImpulsive = isExpense && (impulsiveOverride ?? overLimit);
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
  const sameFunding =
    transaction &&
    amount === transaction.amount &&
    pocketId === transaction.pocketId &&
    destinationId === initialDestinationId;
  const savingsUsed =
    isExpense && !editingSample && !sameFunding && amount !== null
      ? getSavingsUsed(amount, pocket?.balance, pocketSavings?.reserved)
      : 0;
  const goalSavingsUsed = Math.max(0, savingsUsed - (pocket?.reservedSavings ?? 0));
  const hasTransferBalance =
    sameFunding || (amount !== null && canTransferFromBalance(amount, pocket?.balance));
  const transferSavings =
    isTransfer && !sameFunding && hasTransferBalance && amount !== null
      ? getSavingsUsed(amount, pocket?.balance, pocketSavings?.reserved)
      : 0;
  const canSave = Boolean(
    pocket &&
    amount !== null &&
    amount > 0 &&
    (isGoal
      ? selectedGoal && (sameFunding || canTransferFromBalance(amount, pocketSavings?.available))
      : isTransfer
        ? destination && hasTransferBalance
        : !isExpense || categoryId || transaction)
  );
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

  function save(confirmed = false) {
    if (didSave.current || !canSave || !pocket || amount === null) return;
    const source = formPockets.find(({ id }) => id === pocket.id);
    const target = formPockets.find(({ id }) => id === destination?.id);
    if (!source) return;
    const expense =
      type === "expense" && subcategoryId ? { type, subcategoryId, isImpulsive } : null;
    Keyboard.dismiss();
    if (savingsUsed > 0 && !confirmed) {
      setIsConfirmingSavings(true);
      return;
    }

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
      timeLabel:
        transaction?.timeLabel ??
        `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`,
    };
    let saved = false;
    if (transaction) {
      const updated = { ...transaction, ...draft, pocketId: pocket.id, pocketLabel: pocket.name };
      if (updated.type === "transfer" && destination && target) {
        saved = editTransaction(
          {
            ...updated,
            destinationPocketId: destination.id,
            destinationPocketLabel: destination.name,
          },
          source,
          target
        );
      } else if (updated.type === "goal") {
        saved = editTransaction({ ...updated, title: draft.note || updated.goalName }, source);
      } else if (updated.type === "income" || updated.type === "expense") {
        saved = editTransaction(
          {
            ...updated,
            categoryId,
            subcategoryId: subcategoryId ?? undefined,
            isImpulsive,
            iconName:
              subcategoryId && subcategoryId !== initialSubcategoryId
                ? getExpenseSubcategoryIcon(subcategoryId)
                : updated.iconName,
          },
          source
        );
      }
    } else if (type === "goal") {
      saved =
        !!selectedGoal &&
        recordContribution(
          selectedGoal.id,
          {
            amount,
            date,
            note: draft.note,
            timeLabel: draft.timeLabel,
          },
          source
        );
    } else if (type === "transfer") {
      saved = !!target && recordTransfer(draft, source, target);
    } else if (type === "income" || expense) {
      saved = recordTransaction(
        {
          ...draft,
          ...(expense ?? { type: "income", isImpulsive: false }),
          pocketId: pocket.id,
          pocketLabel: pocket.name,
          iconName: categoryId ? BUDGET_CATEGORY_CATALOG[categoryId].iconName : "wallet",
        },
        source
      );
    }
    if (!saved) {
      didSave.current = false;
      setHasSaveError(true);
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
    subcategoryId,
    setSubcategoryId,
    note,
    setNote,
    isCategorySheetOpen,
    setIsCategorySheetOpen,
    setImpulsiveOverride,
    isConfirmingSavings,
    setIsConfirmingSavings,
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
    categorySummary,
    overLimit,
    isImpulsive,
    hasUnsavedChanges,
    sameFunding,
    savingsUsed,
    goalSavingsUsed,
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
