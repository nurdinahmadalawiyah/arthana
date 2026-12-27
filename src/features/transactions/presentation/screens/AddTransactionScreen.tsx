import { useEffect, useRef, useState, type ComponentRef } from "react";
import {
  Dimensions,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTranslation } from "react-i18next";
import { useThemeColor } from "heroui-native/hooks";
import { Switch } from "heroui-native/switch";
import { colorKit } from "heroui-native/utils";
import { formatRupiahDisplay } from "@/core/utils/currency";
import { getPocketIcon } from "@/features/pockets/domain/pocket-config";
import { PocketIconBox } from "@/features/pockets/presentation/components/PocketIconBox";
import { getPocketSavings, type GoalIcon } from "@/features/goals/domain/goal";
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
import { type TransactionRecord, type TransactionType } from "../../domain/transactionConfig";
import { getExpenseSubcategoryIcon } from "../expenseSubcategoryIcons";
import { useTransactionForm } from "../hooks/useTransactionForm";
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
  const useAndroidKeyboardInsets = Platform.OS === "android";
  const [keyboardTop, setKeyboardTop] = useState<number>();
  const [formTop, setFormTop] = useState(0);

  useEffect(() => {
    if (!useAndroidKeyboardInsets) return;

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
  }, [useAndroidKeyboardInsets]);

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
  const {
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
  } = useTransactionForm({ initialPocketId, initialType, transaction });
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

  function revealFocusedNote() {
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
            accessibilityValue={{
              text: categorySummary ? `${subcategoryLabel}, ${categorySummary}` : subcategoryLabel,
            }}
            className="min-h-13 flex-row items-center gap-3 rounded-2xl border border-border px-4 py-2 active:bg-default/40"
            onPress={() => {
              dismissInputs();
              setIsCategorySheetOpen(true);
            }}
          >
            <ArthanaIcon
              name={subcategoryId ? getExpenseSubcategoryIcon(subcategoryId) : "grid"}
              size={20}
              color={subcategoryId ? accent : muted}
            />
            <View className="min-w-0 flex-1 gap-0.5">
              <Text className="text-[15px] font-medium text-foreground">{subcategoryLabel}</Text>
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
            if (useTabletColumns || useAndroidKeyboardInsets) {
              revealFocusedNote();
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
          enabled={!useAndroidKeyboardInsets}
          className="min-h-0 flex-1"
          onLayout={
            useAndroidKeyboardInsets
              ? ({ nativeEvent }) => setFormTop(nativeEvent.layout.y)
              : undefined
          }
          // adjustResize can already shrink this view. A height cap handles edge-to-edge
          // overlap without applying the keyboard inset a second time.
          style={
            useAndroidKeyboardInsets && keyboardTop !== undefined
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
                      onLayout={revealFocusedNote}
                      onContentSizeChange={revealFocusedNote}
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
                className="min-h-0 flex-1"
                contentContainerStyle={{ flexGrow: 1 }}
                onLayout={() => {
                  if (useAndroidKeyboardInsets) {
                    revealFocusedNote();
                  } else if (noteRef.current?.isFocused()) {
                    scrollRef.current?.scrollToEnd();
                  }
                }}
                onContentSizeChange={useAndroidKeyboardInsets ? revealFocusedNote : undefined}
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
              <View className="shrink-0 bg-overlay" style={horizontalInsets}>
                <View
                  className="w-full max-w-xl self-center px-5 pt-3"
                  style={{
                    paddingBottom:
                      useAndroidKeyboardInsets && keyboardTop !== undefined
                        ? 16
                        : Math.max(insets.bottom, 16),
                  }}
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
