import { useEffect, useRef, useState, type ComponentRef } from "react";
import {
  Dimensions,
  Keyboard,
  KeyboardAvoidingView,
  Pressable,
  ScrollView,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { usePreventRemove, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTranslation } from "react-i18next";
import { useThemeColor } from "heroui-native/hooks";
import { Switch } from "heroui-native/switch";
import { colorKit } from "heroui-native/utils";
import { formatRupiahDisplay } from "@/core/utils/currency";
import { CATEGORY_DETAIL_MAP } from "@/features/dashboard/domain/categoryDetailConfig";
import { getPocketIcon } from "@/features/dashboard/domain/categoryPocket";
import { PocketIconBox } from "@/features/dashboard/presentation/components/PocketIconBox";
import { useAllPockets } from "@/features/dashboard/presentation/hooks/useAllPockets";
import {
  getTransactionEditBase,
  usePocketPreviewStore,
} from "@/features/dashboard/presentation/store/pocketPreviewStore";
import { getPocketSavings, getSavedAmount, type GoalIcon } from "@/features/goals/domain/goal";
import {
  ArthanaButton,
  ArthanaChoiceCarousel,
  ArthanaCurrencyField,
  ArthanaCurrencyKeypad,
  ArthanaDialog,
  ArthanaIcon,
  ArthanaIconBox,
  ArthanaLinkButton,
  ArthanaTextField,
  type ArthanaIconName,
} from "@/shared/components/ui";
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
import { useExpenseSubcategories } from "../hooks/useExpenseSubcategories";
import { TransactionCategorySheet } from "../components/TransactionCategorySheet";
import {
  TransactionDayPicker,
  TransactionEntryHeader,
  TransactionTypeTabs,
} from "../components/TransactionEntryHeader";

const SELECTED_GOAL_ICONS = {
  goalsOutline: "goals",
  shieldOutline: "shield",
  airplane: "airplaneFilled",
  heart: "heartFilled",
  laptop: "laptopFilled",
} satisfies Record<GoalIcon, ArthanaIconName>;

export function AddTransactionScreen({
  initialPocketId,
  initialType = "expense",
  transaction,
}: {
  initialPocketId?: string;
  initialType?: TransactionType;
  transaction?: TransactionRecord;
}) {
  const { t } = useTranslation();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const screen = Dimensions.get("screen");
  // The width limit accounts for split screen, while the screen size excludes short landscape phones.
  const useTabletColumns = width >= 768 && Math.min(screen.width, screen.height) >= 600;
  const useAndroidTabletInsets = useTabletColumns && process.env.EXPO_OS === "android";
  const [keyboardTop, setKeyboardTop] = useState<number>();
  const [formTop, setFormTop] = useState(0);

  useEffect(() => {
    if (!useAndroidTabletInsets) return;

    const updateKeyboardTop = () => {
      const frame = Keyboard.metrics();
      setKeyboardTop(frame && frame.height > 0 && frame.screenY > 0 ? frame.screenY : undefined);
    };
    const show = Keyboard.addListener("keyboardDidShow", updateKeyboardTop);
    const hide = Keyboard.addListener("keyboardDidHide", updateKeyboardTop);
    updateKeyboardTop();
    return () => {
      show.remove();
      hide.remove();
    };
  }, [useAndroidTabletInsets]);

  const [foreground, muted, accent, warning, background] = useThemeColor([
    "foreground",
    "muted",
    "accent",
    "warning",
    "background",
  ]);
  const statusBarBackground = useTabletColumns ? background : accent;
  const lightStatusBarContent = colorKit.contrastRatio(statusBarBackground, "#FFFFFF") >= 4.5;
  const horizontalInsets = { paddingLeft: insets.left, paddingRight: insets.right };
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const noteRef = useRef<ComponentRef<typeof ArthanaTextField>>(null);
  const didSave = useRef(false);
  const { pockets, isLoading, hasLoadError, retry } = useAllPockets();
  const { customSubcategories, getLabel } = useExpenseSubcategories();
  const edits = usePocketPreviewStore((state) => state.edits);
  const transactions = usePocketPreviewStore((state) => state.transactions);
  const sampleChanges = usePocketPreviewStore((state) => state.sampleChanges);
  const knownPockets = usePocketPreviewStore((state) => state.pockets);
  const transactionAdjustments = usePocketPreviewStore((state) => state.transactionAdjustments);
  const allocations = usePocketPreviewStore((state) => state.categoryAllocations);
  const recordTransaction = usePocketPreviewStore((state) => state.recordTransaction);
  const recordTransfer = usePocketPreviewStore((state) => state.recordTransfer);
  const goals = usePocketPreviewStore((state) => state.goals);
  const recordContribution = usePocketPreviewStore((state) => state.recordContribution);
  const editTransaction = usePocketPreviewStore((state) => state.editTransaction);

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
        { edits, pockets: knownPockets, goals, transactions, transactionAdjustments },
        transaction
      )
    : { edits, goals };
  const formPockets = [...pockets];
  for (const id of [initialPocketId, initialDestinationId]) {
    if (id && knownPockets[id] && !pockets.some((pocket) => pocket.id === id))
      formPockets.push(knownPockets[id]);
  }
  const availablePockets = formPockets.map((pocket) => ({ ...pocket, ...base.edits[pocket.id] }));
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
    date,
    transaction ? { ...sampleChanges, [transaction.id]: null } : sampleChanges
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
  const pocketOptions = availablePockets.map((option) => {
    const { id, name, iconName, iconColor } = option;
    const balance = isGoal ? getPocketSavings(option, base.goals).available : option.balance;
    return {
      value: id,
      label: name,
      detail: balance == null ? undefined : formatRupiahDisplay(balance, currencyPrefix),
      icon: (
        <PocketIconBox
          name={getPocketIcon(id, iconName)}
          color={iconColor}
          size={17}
          className="h-8 w-8 rounded-full bg-overlay"
        />
      ),
    };
  });

  function dismissInputs() {
    Keyboard.dismiss();
    closeKeypad();
    setHasSaveError(false);
  }

  function changeType(value: TransactionType) {
    dismissInputs();
    setType(value);
  }

  function revealTabletNote() {
    const note = noteRef.current;
    const scrollView = scrollRef.current;
    const viewport = scrollView?.getNativeScrollRef();
    const content = scrollView?.getInnerViewRef();
    if (!note?.isFocused() || !scrollView || !viewport || !content) return;

    const field = note.getBoundingClientRect();
    const visible = viewport.getBoundingClientRect();
    if (visible.height <= 0 || field.height <= 0) return;

    const margin = 8;
    const above = field.top < visible.top + margin;
    const below = field.bottom > visible.bottom - margin;
    if (!above && !below) return;

    const contentTop = content.getBoundingClientRect().top;
    const offset =
      above || field.height + margin * 2 > visible.height
        ? field.top - contentTop - margin
        : field.bottom - contentTop - visible.height + margin;
    scrollView.scrollTo({ y: Math.max(0, offset), animated: false });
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
                ? getExpenseSubcategoryIcon(subcategoryId, customSubcategories)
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
          iconName: categoryId ? CATEGORY_DETAIL_MAP[categoryId].iconName : "wallet",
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

  const details = (
    <View className="w-full max-w-xl self-center rounded-t-[28px] bg-accent/10">
      <TransactionDayPicker
        date={date}
        today={today}
        foregroundColor={foreground}
        iconColor={accent}
        onOpenCalendar={dismissInputs}
        onDateChange={(value) => {
          dismissInputs();
          setDate(value);
        }}
      />
      <View className="gap-3 rounded-t-[28px] bg-overlay px-5 pb-2 pt-5">
        <View className="gap-2">
          {isLoading && availablePockets.length === 0 ? (
            <Text className="text-sm text-muted">{t("transactions.add.loading_pockets")}</Text>
          ) : (
            <ArthanaChoiceCarousel
              isRequired
              label={pocketLabel}
              options={pocketOptions}
              value={pocketId}
              onValueChange={(value) => {
                dismissInputs();
                setPocketId(value);
                if (value === destinationId) setDestinationId(null);
              }}
            />
          )}
          {isTransfer &&
          !sameFunding &&
          pocket &&
          (pocket.balance == null || (amount && amount > pocket.balance)) ? (
            <Text accessibilityRole="alert" className="text-sm text-danger">
              {t(
                pocket.balance == null
                  ? "transactions.add.transfer_missing_balance"
                  : "transactions.add.transfer_insufficient_balance"
              )}
            </Text>
          ) : null}
          {isGoal && pocket && !sameFunding && (
            <Text
              accessibilityLiveRegion="polite"
              className={goalExcess > 0 ? "text-sm text-danger" : "text-sm text-muted"}
            >
              {pocketSavings?.available == null
                ? t("goals.contribution.balance_unknown")
                : t(
                    goalExcess > 0
                      ? "goals.contribution.insufficient"
                      : "goals.contribution.available",
                    {
                      amount: formatRupiahDisplay(
                        goalExcess > 0 ? goalExcess : pocketSavings.available,
                        currencyPrefix
                      ),
                    }
                  )}
            </Text>
          )}
          {hasLoadError && (
            <View className="gap-2">
              <Text accessibilityRole="alert" className="text-sm text-danger">
                {t("transactions.add.pockets_load_error")}
              </Text>
              <ArthanaButton variant="secondary" size="md" onPress={retry}>
                {t("transactions.add.retry")}
              </ArthanaButton>
            </View>
          )}
        </View>

        {isTransfer && (
          <View className="gap-2">
            <ArthanaChoiceCarousel
              isRequired
              label={t("transactions.add.destination_pocket")}
              options={pocketOptions.filter(({ value }) => value !== pocketId)}
              value={destination?.id ?? null}
              onValueChange={(value) => {
                dismissInputs();
                setDestinationId(value);
              }}
            />
            {transferSavings > 0 && destination && (
              <Text accessibilityLiveRegion="polite" className="text-sm text-muted">
                {t("transactions.add.transfer_savings", {
                  amount: formatRupiahDisplay(transferSavings, currencyPrefix),
                })}
              </Text>
            )}
            {!transaction && hasSaveError && (
              <Text accessibilityRole="alert" className="text-sm text-danger">
                {t("transactions.add.transfer_save_error")}
              </Text>
            )}
          </View>
        )}

        {transaction?.type === "goal" && (
          <View className="flex-row items-center gap-3 rounded-2xl bg-surface-secondary px-3 py-2">
            <ArthanaIconBox name={transaction.iconName} tone="accent" boxSize={36} size={18} />
            <View className="min-w-0 flex-1">
              <Text className="text-xs text-muted">{t("goals.contribution.goal_label")}</Text>
              <Text className="text-base font-semibold text-foreground">
                {transaction.goalName}
              </Text>
            </View>
          </View>
        )}
        {isGoal && !transaction && (
          <View className="gap-2">
            {activeGoals.length > 0 ? (
              <ArthanaChoiceCarousel
                isRequired
                label={t("goals.contribution.goal_label")}
                options={activeGoals.map((goal) => {
                  const isSelected = goal.id === selectedGoal?.id;
                  return {
                    value: goal.id,
                    label: goal.name || t(`goals.samples.${goal.id}`),
                    icon: (
                      <ArthanaIconBox
                        name={isSelected ? SELECTED_GOAL_ICONS[goal.icon] : goal.icon}
                        tone={isSelected ? "neutral" : "accent"}
                        className={isSelected ? "bg-overlay" : undefined}
                        boxSize={32}
                        size={17}
                      />
                    ),
                  };
                })}
                value={selectedGoal?.id ?? null}
                onValueChange={(value) => {
                  dismissInputs();
                  setGoalId(value);
                }}
              />
            ) : (
              <View className="items-start gap-1 rounded-2xl bg-surface-secondary p-3">
                <Text className="text-sm text-muted">{t("goals.contribution.no_active")}</Text>
                <ArthanaLinkButton onPress={() => router.push("/(tabs)/goals")}>
                  {t("goals.title")}
                </ArthanaLinkButton>
              </View>
            )}
            {hasSaveError && (
              <Text accessibilityRole="alert" className="text-sm text-danger">
                {t("goals.contribution.save_error")}
              </Text>
            )}
          </View>
        )}

        {isExpense && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t("transactions.add.expense_category")}
            accessibilityState={{ expanded: isCategorySheetOpen }}
            accessibilityValue={{
              text: categorySummary ? `${subcategoryLabel}, ${categorySummary}` : subcategoryLabel,
            }}
            className="min-h-12 flex-row items-center gap-2 rounded-field bg-default px-3 py-3 active:opacity-80 android:border-[1.5px] android:border-transparent"
            onPress={() => {
              dismissInputs();
              setIsCategorySheetOpen(true);
            }}
          >
            <ArthanaIcon
              name={
                subcategoryId
                  ? getExpenseSubcategoryIcon(subcategoryId, customSubcategories)
                  : "grid"
              }
              size={20}
              color={subcategoryId ? accent : muted}
            />
            <View className="min-w-0 flex-1 gap-0.5">
              <Text
                className={`text-base ${subcategoryId ? "text-foreground" : "text-field-placeholder"}`}
              >
                {subcategoryLabel}
              </Text>
              {categorySummary && <Text className="text-xs text-muted">{categorySummary}</Text>}
            </View>
            <ArthanaIcon name="chevronDown" size={18} color={muted} />
          </Pressable>
        )}

        <ArthanaTextField
          ref={noteRef}
          accessibilityLabel={t("transactions.add.note")}
          prefixIcon="documentText"
          className="py-3 text-base"
          placeholder={t("transactions.add.note_placeholder")}
          value={note}
          onChangeText={(value) => {
            setHasSaveError(false);
            setNote(value);
          }}
          onFocus={() => {
            closeKeypad();
            if (useTabletColumns) {
              revealTabletNote();
            } else {
              scrollRef.current?.scrollToEnd();
            }
          }}
          maxLength={80}
          multiline
          textAlignVertical="center"
          submitBehavior="newline"
        />

        {hasSaveError && (transaction || (!isGoal && !isTransfer)) && (
          <Text accessibilityRole="alert" className="text-sm text-danger">
            {t(transaction ? "transactions.edit.error" : "transactions.add.save_error")}
          </Text>
        )}

        {isExpense && (
          <View className="gap-2 px-1">
            <View className="min-h-11 flex-row items-center gap-3">
              <ArthanaIcon name="bolt" size={19} color={isImpulsive ? warning : muted} />
              <Text className="flex-1 text-sm font-medium text-foreground">
                {t("transactions.add.impulsive")}
              </Text>
              <Switch
                accessibilityLabel={t("transactions.add.impulsive")}
                isSelected={isImpulsive}
                onSelectedChange={setImpulsiveOverride}
              />
            </View>
            {overLimit && (
              <View className="flex-row items-start gap-2 rounded-xl bg-warning/10 p-3">
                <ArthanaIcon name="alertCircle" size={16} color={warning} />
                <Text accessibilityLiveRegion="polite" className="flex-1 text-sm text-foreground">
                  {t("transactions.add.over_limit")}
                </Text>
              </View>
            )}
          </View>
        )}
      </View>
    </View>
  );

  const amountInput = (
    <ArthanaCurrencyField
      amount={amount}
      prefix={currencyPrefix}
      accessibilityLabel={amountLabel}
      keypad={{
        ...amountField,
        appearance: "prominent",
        prominentForegroundColor: "#FFFFFF",
        onOpen: () => {
          Keyboard.dismiss();
          setHasSaveError(false);
          amountField.onOpen();
          if (!useTabletColumns) scrollRef.current?.scrollTo({ y: 0, animated: false });
        },
      }}
    />
  );
  const submitButton = (
    <ArthanaButton
      size="md"
      accessibilityLabel={t(
        transaction
          ? "transactions.edit.save"
          : isGoal
            ? "goals.contribution.save"
            : isTransfer
              ? "transactions.add.save_transfer"
              : "transactions.add.save"
      )}
      isDisabled={!canSave || leaving || (!!transaction && !hasUnsavedChanges)}
      onPress={() => save()}
    >
      {t(
        transaction
          ? "transactions.edit.save"
          : isGoal
            ? "goals.contribution.add"
            : "transactions.add.done"
      )}
    </ArthanaButton>
  );
  const amountKeypad = keypad && <ArthanaCurrencyKeypad {...keypad} showDivider={false} />;

  return (
    <View className={useTabletColumns ? "flex-1 bg-background" : "flex-1 bg-accent"}>
      <StatusBar style={lightStatusBarContent ? "light" : "dark"} />
      <View className="flex-1">
        <TransactionEntryHeader
          type={type}
          onTypeChange={changeType}
          onBack={goBack}
          tabletLayout={useTabletColumns}
          editing={!!transaction}
        />
        <KeyboardAvoidingView
          behavior="padding"
          enabled={!useAndroidTabletInsets}
          className="min-h-0 flex-1"
          onLayout={
            useAndroidTabletInsets
              ? ({ nativeEvent }) => setFormTop(nativeEvent.layout.y)
              : undefined
          }
          // adjustResize can already shrink this view. A height cap handles edge-to-edge
          // overlap without applying the keyboard inset a second time.
          style={
            useAndroidTabletInsets && keyboardTop !== undefined
              ? { maxHeight: Math.max(0, keyboardTop - formTop) }
              : undefined
          }
        >
          {useTabletColumns ? (
            <View className="min-h-0 flex-1" style={horizontalInsets}>
              <View
                className="min-h-0 w-full max-w-5xl flex-1 flex-row items-stretch gap-6 self-center px-8 pt-3"
                style={{ paddingBottom: Math.max(insets.bottom, 20) }}
              >
                <View className="min-h-0 w-[38%] overflow-hidden rounded-[28px] bg-accent">
                  <ScrollView
                    className="flex-1"
                    contentContainerClassName="grow gap-2 py-4"
                    bounces={false}
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={false}
                  >
                    <View className="min-h-28 grow justify-center">
                      <Text
                        aria-hidden
                        className="px-4 text-center text-sm font-semibold text-white"
                      >
                        {amountLabel}
                      </Text>
                      <View>{amountInput}</View>
                    </View>
                    {amountKeypad && (
                      <View className="mx-3 rounded-2xl bg-overlay px-3 pb-3 pt-1">
                        {amountKeypad}
                      </View>
                    )}
                  </ScrollView>
                </View>

                <View className="min-h-0 min-w-0 flex-1 gap-3">
                  {!transaction && (
                    <TransactionTypeTabs type={type} onTypeChange={changeType} fullWidth />
                  )}
                  <View className="min-h-0 flex-1 overflow-hidden rounded-[28px] border border-border bg-overlay">
                    <ScrollView
                      ref={scrollRef}
                      className="min-h-0 flex-1"
                      bounces={false}
                      keyboardShouldPersistTaps="handled"
                      showsVerticalScrollIndicator={false}
                      onLayout={revealTabletNote}
                      onContentSizeChange={revealTabletNote}
                    >
                      {details}
                    </ScrollView>
                    {!keypad && (
                      <View className="items-end px-5 py-4">
                        <View className="w-full max-w-44">{submitButton}</View>
                      </View>
                    )}
                  </View>
                </View>
              </View>
            </View>
          ) : (
            <>
              <ScrollView
                ref={scrollRef}
                bounces={false}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                className="flex-1"
                contentContainerStyle={{ flexGrow: 1 }}
                onLayout={() => {
                  if (noteRef.current?.isFocused()) scrollRef.current?.scrollToEnd();
                }}
              >
                <View className="grow" style={horizontalInsets}>
                  <View className="w-full max-w-xl grow self-center">{amountInput}</View>
                </View>
                <View
                  className="overflow-hidden rounded-t-[28px] bg-overlay"
                  style={horizontalInsets}
                >
                  {details}
                </View>
              </ScrollView>
              <View className="bg-overlay" style={horizontalInsets}>
                <View
                  className="w-full max-w-xl self-center px-5 pt-3"
                  style={{ paddingBottom: Math.max(insets.bottom, 16) }}
                >
                  {amountKeypad ?? submitButton}
                </View>
              </View>
            </>
          )}
        </KeyboardAvoidingView>
      </View>
      {isCategorySheetOpen && (
        <TransactionCategorySheet
          category={subcategoryId}
          onDismissed={(selection) => {
            setIsCategorySheetOpen(false);
            if (selection) setSubcategoryId(selection);
          }}
        />
      )}
      <ArthanaDialog
        isOpen={isConfirmingSavings}
        presentation="modal"
        onOpenChange={setIsConfirmingSavings}
        title={t("transactions.add.savings_title")}
        description={[
          t("transactions.add.savings_warning", {
            amount: formatRupiahDisplay(savingsUsed, currencyPrefix),
            pocket: pocket?.name,
          }),
          goalSavingsUsed > 0 &&
            t("goals.contribution.spending_warning", {
              amount: formatRupiahDisplay(goalSavingsUsed, currencyPrefix),
            }),
        ]
          .filter(Boolean)
          .join(" ")}
        cancelLabel={t("transactions.add.edit_draft")}
        confirmLabel={t("transactions.add.save_anyway")}
        onConfirm={() => save(true)}
      />
      <ArthanaDialog
        isOpen={!!discardAction}
        presentation="modal"
        onOpenChange={(open) => {
          if (!open) setDiscardAction(undefined);
        }}
        title={t("transactions.add.discard.title")}
        description={t("transactions.add.discard.description")}
        cancelLabel={t("transactions.add.discard.keep")}
        cancelVariant="primary"
        confirmLabel={t("transactions.add.discard.confirm")}
        confirmVariant="danger-soft"
        onConfirm={() => {
          setLeaving(true);
          discardAction?.();
        }}
      />
    </View>
  );
}
