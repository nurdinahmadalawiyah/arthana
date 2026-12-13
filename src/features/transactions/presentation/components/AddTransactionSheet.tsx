import { useCallback, useRef, useState, type ComponentRef } from "react";
import { Keyboard, Pressable, ScrollView, Text, View } from "react-native";
import { useTranslation } from "react-i18next";
import { useThemeColor } from "heroui-native/hooks";
import { Label } from "heroui-native/label";
import { ScrollShadow } from "heroui-native/scroll-shadow";
import { Switch } from "heroui-native/switch";
import { TextArea } from "heroui-native/text-area";
import { TextField } from "heroui-native/text-field";
import { formatRupiahDisplay } from "@/core/utils/currency";
import { CATEGORY_DETAIL_MAP } from "@/features/dashboard/domain/categoryDetailConfig";
import { getPocketIcon } from "@/features/dashboard/domain/categoryPocket";
import { PocketIconBox } from "@/features/dashboard/presentation/components/PocketIconBox";
import { usePocketList } from "@/features/dashboard/presentation/hooks/useAllPockets";
import { usePocketPreviewStore } from "@/features/dashboard/presentation/store/pocketPreviewStore";
import {
  ArthanaBottomSheet,
  ArthanaSheetScrollView,
  ArthanaButton,
  ArthanaCalendar,
  ArthanaChoiceCarousel,
  ArthanaCurrencyField,
  ArthanaCurrencyKeypad,
  ArthanaDialog,
  ArthanaIcon,
  ArthanaIconBox,
  ArthanaTab,
  formatCalendarDate,
} from "@/shared/components/ui";
import { useArthanaAmountKeypad } from "@/shared/hooks/useArthanaAmountKeypad";
import { useResponsive } from "@/shared/hooks/useResponsive";
import {
  getExpenseCategoryForSubcategory,
  TRANSACTION_TYPES,
  type SelectableExpenseSubcategory,
  type TransactionType,
} from "../../domain/transactionConfig";
import {
  canTransferFromBalance,
  getLocalTransactionDate,
  getPreviewSpending,
  getSavingsUsed,
} from "../../domain/transactionEntry";
import { useExpenseSubcategories } from "../hooks/useExpenseSubcategories";
import { useTransactionEntryStore } from "../store/transactionEntryStore";
import { ExpenseSubcategoryPicker } from "./ExpenseSubcategoryPicker";

type CategoryPickerState = "closed" | "open" | "closing";

interface AddTransactionSheetProps {
  isOpen: boolean;
  onClose: () => void;
  initialPocketId?: string;
}

function AddTransactionSheet({ isOpen, onClose, initialPocketId }: AddTransactionSheetProps) {
  const { t, i18n } = useTranslation();
  const language = i18n.resolvedLanguage ?? "id";
  const { isTabletLayout } = useResponsive();
  const [foreground, warning, overlayColor] = useThemeColor(["foreground", "warning", "overlay"]);
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const pickerScrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const pendingSubcategory = useRef<SelectableExpenseSubcategory | null>(null);
  const amountPosition = useRef(0);
  const didSave = useRef(false);
  const { pockets, isLoading, hasLoadError, retry } = usePocketList(isOpen);
  const { customSubcategories, getLabel } = useExpenseSubcategories();
  const edits = usePocketPreviewStore((state) => state.edits);
  const transactions = usePocketPreviewStore((state) => state.transactions);
  const allocations = usePocketPreviewStore((state) => state.categoryAllocations);
  const recordTransaction = usePocketPreviewStore((state) => state.recordTransaction);
  const recordTransfer = usePocketPreviewStore((state) => state.recordTransfer);

  const today = getLocalTransactionDate(new Date());
  const [type, setType] = useState<TransactionType>("expense");
  const [pocketId, setPocketId] = useState(initialPocketId ?? null);
  const [destinationId, setDestinationId] = useState<string | null>(null);
  const [subcategoryId, setSubcategoryId] = useState<SelectableExpenseSubcategory | null>(null);
  const [initialDate] = useState(today);
  const [date, setDate] = useState(initialDate);
  const [month, setMonth] = useState(today.slice(0, 7));
  const [note, setNote] = useState("");
  const [isDateOpen, setIsDateOpen] = useState(false);
  const [categoryPicker, setCategoryPicker] = useState<CategoryPickerState>("closed");
  const [impulsiveOverride, setImpulsiveOverride] = useState<boolean | null>(null);
  const [isConfirming, setIsConfirming] = useState(false);
  const [showDiscardDialog, setShowDiscardDialog] = useState(false);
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
        className="h-8 w-8 rounded-xl"
      />
    ),
  }));
  const dateLabel = t("transactions.add.date");
  const formattedDate = formatCalendarDate(date, language);
  const dateValue =
    date === today ? `${t("transactions.add.today")} · ${formattedDate}` : formattedDate;
  const noteLabel = t("transactions.add.note");
  const impulsiveLabel = t("transactions.add.impulsive");
  const expenseCategoryLabel = t("transactions.add.expense_category");
  const finishCategoryPicker = useCallback(() => {
    if (pendingSubcategory.current) {
      setSubcategoryId(pendingSubcategory.current);
      closeKeypad();
      setIsDateOpen(false);
    }
    pendingSubcategory.current = null;
    setCategoryPicker("closed");
  }, [closeKeypad]);

  function preparePocketSelection() {
    Keyboard.dismiss();
    closeKeypad();
    setIsDateOpen(false);
    setHasTransferError(false);
  }

  function openDatePicker() {
    Keyboard.dismiss();
    closeKeypad();
    setMonth(date.slice(0, 7));
    setIsDateOpen(true);
  }

  function openCategoryPicker() {
    if (categoryPicker !== "closed") return;
    Keyboard.dismiss();
    setCategoryPicker("open");
  }

  function closeCategoryPicker() {
    setCategoryPicker((state) => (state === "open" ? "closing" : state));
  }

  function close() {
    Keyboard.dismiss();
    onClose();
  }

  function allowDismiss() {
    if (!hasUnsavedChanges) return true;
    Keyboard.dismiss();
    setShowDiscardDialog(true);
    return false;
  }

  function save(confirmed: boolean) {
    if (didSave.current || !canSave || !pocket || amount === null) return;
    const expense =
      type === "expense" && subcategoryId ? { type, subcategoryId, isImpulsive } : null;
    if (type === "expense" && !expense) return;
    Keyboard.dismiss();
    setIsDateOpen(false);
    if (savingsUsed > 0 && !confirmed) {
      setIsConfirming(true);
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
    close();
  }

  const form = isConfirming ? (
    <View className="w-full max-w-xl gap-3 self-center rounded-2xl border border-border bg-surface-secondary p-4">
      <View className="flex-row items-center gap-2.5">
        <ArthanaIcon name="alertCircle" size={20} color={warning} />
        <Text accessibilityRole="header" className="flex-1 text-base font-bold text-foreground">
          {t("transactions.add.savings_title")}
        </Text>
      </View>
      <Text accessibilityLiveRegion="polite" className="text-sm leading-5 text-foreground">
        {t("transactions.add.savings_warning", {
          amount: formatRupiahDisplay(savingsUsed, currencyPrefix),
          pocket: pocket?.name,
        })}
      </Text>
    </View>
  ) : (
    <View className="w-full max-w-xl gap-4 self-center pb-1">
      <ArthanaTab
        items={TRANSACTION_TYPES.map((value) => ({
          value,
          label: t(`transactions.summary.${value}`),
        }))}
        value={type}
        onValueChange={(value) => {
          preparePocketSelection();
          setType(value);
        }}
        accessibilityLabel={t("transactions.filters.type")}
        triggerClassName="min-h-9"
      />

      <View
        onLayout={({ nativeEvent }) => {
          amountPosition.current = nativeEvent.layout.y;
        }}
      >
        <ArthanaCurrencyField
          amount={amount}
          prefix={currencyPrefix}
          accessibilityLabel={amountLabel}
          keypad={{
            ...amountField,
            appearance: "prominent",
            onOpen: () => {
              Keyboard.dismiss();
              setIsDateOpen(false);
              setHasTransferError(false);
              amountField.onOpen();
              scrollRef.current?.scrollTo({ y: amountPosition.current });
            },
          }}
        />
      </View>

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
              preparePocketSelection();
              setPocketId(value);
              if (value === destinationId) setDestinationId(null);
            }}
          />
        )}
        {isTransfer && pocket && (pocket.balance == null || (amount && amount > pocket.balance)) ? (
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
              preparePocketSelection();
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
        <View className="gap-2">
          <Label isRequired>{expenseCategoryLabel}</Label>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={expenseCategoryLabel}
            accessibilityValue={{
              text: categorySummary ? `${subcategoryLabel}, ${categorySummary}` : subcategoryLabel,
            }}
            className="min-h-14 flex-row items-center gap-3 rounded-2xl border border-border bg-surface px-3 py-2 active:bg-default/40"
            onPress={openCategoryPicker}
          >
            <ArthanaIconBox name="grid" size={18} className="h-9 w-9 rounded-xl" />
            <View className="min-w-0 flex-1 gap-0.5">
              <Text className="text-sm font-semibold text-foreground">{subcategoryLabel}</Text>
              {categorySummary && <Text className="text-xs text-muted">{categorySummary}</Text>}
            </View>
            <ArthanaIcon name="chevronRight" size={19} color={foreground} />
          </Pressable>
        </View>
      )}

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={dateLabel}
        accessibilityValue={{ text: dateValue }}
        accessibilityState={{ expanded: isDateOpen }}
        className={`min-h-14 flex-row items-center gap-3 rounded-2xl border bg-surface px-3 py-2 active:bg-default/40 ${isDateOpen ? "border-accent" : "border-border"}`}
        onPress={openDatePicker}
      >
        <ArthanaIconBox name="calendar" size={18} className="h-9 w-9 rounded-xl" />
        <View className="min-w-0 flex-1 gap-0.5">
          <Text className="text-xs font-medium text-muted">{dateLabel}</Text>
          <Text className="text-sm font-semibold text-foreground">{dateValue}</Text>
        </View>
        <ArthanaIcon name="chevronRight" size={19} color={foreground} />
      </Pressable>

      <TextField className="gap-2">
        <Label>{noteLabel}</Label>
        <TextArea
          variant="secondary"
          className="h-24"
          accessibilityLabel={noteLabel}
          placeholder={t("transactions.add.note_placeholder")}
          value={note}
          onChangeText={setNote}
          onFocus={() => {
            setIsDateOpen(false);
            closeKeypad();
          }}
          maxLength={80}
          numberOfLines={3}
          submitBehavior="newline"
        />
      </TextField>

      {isExpense && (
        <View className="gap-2 rounded-2xl border border-border bg-surface-secondary px-3.5 py-2">
          <View className="min-h-11 flex-row items-center justify-between gap-3">
            <Text className="flex-1 text-[15px] font-semibold text-foreground">
              {impulsiveLabel}
            </Text>
            <Switch
              accessibilityLabel={impulsiveLabel}
              isSelected={isImpulsive}
              onSelectedChange={setImpulsiveOverride}
            />
          </View>
          {overLimit && (
            <View className="flex-row items-start gap-2 pb-1">
              <ArthanaIcon name="alertCircle" size={16} color={warning} />
              <Text accessibilityLiveRegion="polite" className="flex-1 text-sm text-foreground">
                {t("transactions.add.over_limit")}
              </Text>
            </View>
          )}
        </View>
      )}
    </View>
  );

  return (
    <ArthanaBottomSheet
      isOpen={isOpen}
      onBeforeDismiss={allowDismiss}
      onOpenChange={(open) => {
        if (!open) close();
      }}
      title={t("transactions.add.title")}
      closeLabel={t("transactions.add.close")}
      compactCloseButton
      avoidKeyboard
      sideSheetSwipeToDismiss={false}
      withSideSheetScrollShadow
      scrollableRef={scrollRef}
      isOverlayModal={isOpen && showDiscardDialog}
      onBackPress={() => {
        if (showDiscardDialog) {
          setShowDiscardDialog(false);
          return true;
        }
        if (categoryPicker !== "closed") {
          closeCategoryPicker();
          return true;
        }
        if (hasUnsavedChanges || !keypad) return false;
        closeKeypad();
        return true;
      }}
      overlay={
        <>
          {categoryPicker !== "closed" && (
            <ArthanaBottomSheet
              isOpen={isOpen && categoryPicker === "open"}
              onOpenChange={(open) => {
                if (!open) closeCategoryPicker();
              }}
              onDismissed={finishCategoryPicker}
              title={t("transactions.add.expense_category_question")}
              tabletPresentation="bottom-sheet"
              scrollableRef={pickerScrollRef}
              footer={
                <ArthanaButton
                  variant="secondary"
                  size="md"
                  className="max-w-xl self-center"
                  onPress={closeCategoryPicker}
                >
                  {t("transactions.add.back_to_transaction")}
                </ArthanaButton>
              }
            >
              <ArthanaSheetScrollView
                ref={pickerScrollRef}
                nestedScrollEnabled
                showsVerticalScrollIndicator={false}
                className="shrink"
              >
                <ExpenseSubcategoryPicker
                  value={subcategoryId}
                  onSelect={(id) => {
                    if (categoryPicker !== "open" || pendingSubcategory.current) return;
                    pendingSubcategory.current = id;
                    closeCategoryPicker();
                  }}
                />
              </ArthanaSheetScrollView>
            </ArthanaBottomSheet>
          )}
          <ArthanaDialog
            isOpen={isOpen && showDiscardDialog}
            presentation="overlay"
            onOpenChange={setShowDiscardDialog}
            title={t("transactions.add.discard.title")}
            description={t("transactions.add.discard.description")}
            cancelLabel={t("transactions.add.discard.keep")}
            cancelVariant="primary"
            confirmLabel={t("transactions.add.discard.confirm")}
            confirmVariant="danger-soft"
            onConfirm={close}
          />
        </>
      }
      footer={
        <View className="w-full max-w-xl gap-2 self-center">
          {isConfirming ? (
            <>
              <ArthanaButton size="md" onPress={() => save(true)}>
                {t("transactions.add.save_anyway")}
              </ArthanaButton>
              <ArthanaButton variant="secondary" size="md" onPress={() => setIsConfirming(false)}>
                {t("transactions.add.edit_draft")}
              </ArthanaButton>
            </>
          ) : keypad ? (
            <ArthanaCurrencyKeypad {...keypad} />
          ) : (
            <ArthanaButton size="md" isDisabled={!canSave} onPress={() => save(false)}>
              {t(isTransfer ? "transactions.add.save_transfer" : "transactions.add.save")}
            </ArthanaButton>
          )}
        </View>
      }
    >
      {isTabletLayout ? (
        form
      ) : (
        <ScrollShadow className="shrink" color={overlayColor} size={36}>
          <ArthanaSheetScrollView
            ref={scrollRef}
            nestedScrollEnabled
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            className="shrink"
          >
            {form}
          </ArthanaSheetScrollView>
        </ScrollShadow>
      )}
      <ArthanaCalendar
        isOpen={isOpen && isDateOpen}
        onOpenChange={setIsDateOpen}
        month={month}
        onMonthChange={setMonth}
        value={date}
        maxDate={today}
        onSelect={setDate}
      />
    </ArthanaBottomSheet>
  );
}

export function TransactionEntryHost() {
  const request = useTransactionEntryStore((state) => state.request);
  const close = useTransactionEntryStore((state) => state.close);
  if (!request) return null;

  return (
    <AddTransactionSheet
      key={request.key}
      isOpen={request.isOpen}
      initialPocketId={request.pocketId}
      onClose={() => close(request.key)}
    />
  );
}
