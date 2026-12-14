import { useRef, useState, type ComponentRef } from "react";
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
import { usePocketPreviewStore } from "@/features/dashboard/presentation/store/pocketPreviewStore";
import {
  ArthanaButton,
  ArthanaChoiceCarousel,
  ArthanaCurrencyField,
  ArthanaCurrencyKeypad,
  ArthanaDialog,
  ArthanaIcon,
  ArthanaTextField,
} from "@/shared/components/ui";
import { useArthanaAmountKeypad } from "@/shared/hooks/useArthanaAmountKeypad";
import {
  getExpenseCategoryForSubcategory,
  type SelectableExpenseSubcategory,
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

export function AddTransactionScreen({ initialPocketId }: { initialPocketId?: string }) {
  const { t } = useTranslation();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const screen = Dimensions.get("screen");
  // The width limit accounts for split screen, while the screen size excludes short landscape phones.
  const useTabletColumns = width >= 768 && Math.min(screen.width, screen.height) >= 600;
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
  const allocations = usePocketPreviewStore((state) => state.categoryAllocations);
  const recordTransaction = usePocketPreviewStore((state) => state.recordTransaction);
  const recordTransfer = usePocketPreviewStore((state) => state.recordTransfer);

  const today = getLocalTransactionDate(new Date());
  const [initialDate] = useState(today);
  const [type, setType] = useState<TransactionType>("expense");
  const [pocketId, setPocketId] = useState<string | null>(initialPocketId ?? null);
  const [destinationId, setDestinationId] = useState<string | null>(null);
  const [date, setDate] = useState(initialDate);
  const [subcategoryId, setSubcategoryId] = useState<SelectableExpenseSubcategory | null>(null);
  const [note, setNote] = useState("");
  const [isCategorySheetOpen, setIsCategorySheetOpen] = useState(false);
  const [impulsiveOverride, setImpulsiveOverride] = useState<boolean | null>(null);
  const [isConfirmingSavings, setIsConfirmingSavings] = useState(false);
  const [discardAction, setDiscardAction] = useState<() => void>();
  const [leaving, setLeaving] = useState(false);
  const [hasTransferError, setHasTransferError] = useState(false);
  const { amount, field: amountField, close: closeKeypad, keypad } = useArthanaAmountKeypad();

  const isExpense = type === "expense";
  const isTransfer = type === "transfer";
  const currencyPrefix = t("transactions.currency_prefix");
  const availablePockets = pockets.map((pocket) => ({ ...pocket, ...edits[pocket.id] }));
  const pocket = availablePockets.find(({ id }) => id === pocketId);
  const destination = availablePockets.find(({ id }) => id === destinationId && id !== pocketId);
  const categoryId =
    isExpense && subcategoryId
      ? getExpenseCategoryForSubcategory(subcategoryId, customSubcategories)
      : null;
  const limits = getPreviewSpending(transactions, allocations, date);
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
    amount !== null ||
    note !== "" ||
    type !== "expense" ||
    pocketId !== (initialPocketId ?? null) ||
    destinationId !== null ||
    subcategoryId !== null ||
    date !== initialDate ||
    isImpulsive !== overLimit;
  const savingsUsed =
    isExpense && amount !== null
      ? getSavingsUsed(amount, pocket?.balance, pocket?.reservedSavings)
      : 0;
  const hasTransferBalance = amount !== null && canTransferFromBalance(amount, pocket?.balance);
  const transferSavings =
    isTransfer && hasTransferBalance && amount !== null
      ? getSavingsUsed(amount, pocket?.balance, pocket?.reservedSavings)
      : 0;
  const canSave = Boolean(
    pocket &&
    amount !== null &&
    amount > 0 &&
    (isTransfer ? destination && hasTransferBalance : !isExpense || categoryId)
  );
  const amountLabel = t("transactions.add.amount");
  const pocketLabel = t(
    type === "income" ? "transactions.add.destination_pocket" : "transactions.add.source_pocket"
  );
  const pocketOptions = availablePockets.map(({ id, name, balance, iconName, iconColor }) => ({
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
  }));

  function dismissInputs() {
    Keyboard.dismiss();
    closeKeypad();
    setHasTransferError(false);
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
    else router.replace("/(tabs)/transactions");
  }

  function save(confirmed = false) {
    if (didSave.current || !canSave || !pocket || amount === null) return;
    const expense =
      type === "expense" && subcategoryId ? { type, subcategoryId, isImpulsive } : null;
    if (type === "expense" && !expense) return;
    Keyboard.dismiss();
    if (savingsUsed > 0 && !confirmed) {
      setIsConfirmingSavings(true);
      return;
    }

    didSave.current = true;
    const now = new Date();
    const draft = {
      amount,
      title:
        note.trim() ||
        (expense ? getLabel(expense.subcategoryId) : t(`transactions.summary.${type}`)),
      date,
      timeLabel: `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`,
    };
    if (type === "transfer") {
      if (!destination || !recordTransfer(draft, pocket, destination)) {
        didSave.current = false;
        setHasTransferError(true);
        return;
      }
    } else {
      recordTransaction(
        {
          ...draft,
          ...(expense ?? { type: "income", isImpulsive: false }),
          pocketId: pocket.id,
          pocketLabel: pocket.name,
          iconName: categoryId ? CATEGORY_DETAIL_MAP[categoryId].iconName : "wallet",
        },
        pocket
      );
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
            {hasTransferError && (
              <Text accessibilityRole="alert" className="text-sm text-danger">
                {t("transactions.add.transfer_save_error")}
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
          onChangeText={setNote}
          onFocus={() => {
            closeKeypad();
            scrollRef.current?.scrollToEnd();
          }}
          maxLength={80}
          multiline
          textAlignVertical="center"
          submitBehavior="newline"
        />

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
          setHasTransferError(false);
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
        isTransfer ? "transactions.add.save_transfer" : "transactions.add.save"
      )}
      isDisabled={!canSave || leaving}
      onPress={() => save()}
    >
      {t("transactions.add.done")}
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
        />
        <KeyboardAvoidingView behavior="padding" className="flex-1">
          {useTabletColumns ? (
            <View className="min-h-0 flex-1" style={horizontalInsets}>
              <View
                className="min-h-0 w-full max-w-5xl flex-1 flex-row items-stretch gap-6 self-center px-8 pt-3"
                style={{ paddingBottom: Math.max(insets.bottom, 20) }}
              >
                <View className="min-h-0 w-[38%] gap-3">
                  <TransactionTypeTabs type={type} onTypeChange={changeType} fullWidth />
                  <View className="min-h-0 flex-1 overflow-hidden rounded-[28px] bg-accent">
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
                </View>

                <View className="min-h-0 min-w-0 flex-1 overflow-hidden rounded-[28px] border border-border bg-overlay">
                  <ScrollView
                    ref={scrollRef}
                    className="flex-1"
                    bounces={false}
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={false}
                    onLayout={() => {
                      if (noteRef.current?.isFocused()) scrollRef.current?.scrollToEnd();
                    }}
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
        description={t("transactions.add.savings_warning", {
          amount: formatRupiahDisplay(savingsUsed, currencyPrefix),
          pocket: pocket?.name,
        })}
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
