import { useAndroidKeyboardTop } from "@/shared/hooks/useAndroidKeyboardTop";
import { useStableFormColumns } from "@/shared/hooks/useResponsive";
import { ArthanaInlineFeedback } from "@/shared/components/ui/ArthanaInlineFeedback";
import { PocketChoiceCarousel } from "@/features/pockets/presentation/components/PocketChoiceCarousel";
import { ArthanaFieldTrigger } from "@/shared/components/ui/ArthanaFieldLayout";
import { useEffect, useRef, useState, type ComponentRef } from "react";
import { Keyboard, KeyboardAvoidingView, Platform, ScrollView, Text, View } from "react-native";
import Animated, {
  useAnimatedReaction,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTranslation } from "react-i18next";
import { useThemeColor } from "heroui-native/hooks";
import { colorKit } from "heroui-native/utils";
import { formatRupiahDisplay } from "@/core/utils/currency";
import { getPocketSavings, type GoalIcon } from "@/features/goals/domain/goal";
import { GoalBudgetDialog } from "@/features/goals/presentation/components/GoalBudgetDialog";
import {
  ArthanaButton,
  ArthanaChoiceCarousel,
  ArthanaCurrencyField,
  ArthanaCurrencyKeypad,
  ArthanaDialog,
  ArthanaIcon,
  ArthanaIconBox,
  ArthanaIconButton,
  ArthanaLinkButton,
  ArthanaScrollShadow,
  ArthanaSwitch,
  ArthanaTextField,
  type ArthanaIconName,
} from "@/shared/components/ui";
import { type TransactionRecord, type TransactionType } from "../../domain/transactionConfig";
import { useTransactionForm } from "../hooks/useTransactionForm";
import { TransactionCategorySheet } from "../components/TransactionCategorySheet";
import {
  HEADER_GUTTER,
  STICKY_BACK_SPACE,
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

const HEADER_TAB_PADDING = 8;
// AppBarWrapper's 56pt row has 8pt top padding, so its controls center at 32pt.
const APP_BAR_CONTENT_CENTER = 32;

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
  const useTabletColumns = useStableFormColumns();
  const hasStickyTabs = !useTabletColumns && !transaction;
  const useAndroidKeyboardInsets = Platform.OS === "android";
  const keyboardTop = useAndroidKeyboardTop(useAndroidKeyboardInsets);
  const [formTop, setFormTop] = useState(0);
  const [isNoteFocused, setIsNoteFocused] = useState(false);
  const [compactTabs, setCompactTabs] = useState(false);
  const compactMode = useSharedValue(false);
  const scrollOffset = useSharedValue(0);
  const stickyTabCenterOffset = useSharedValue(0);
  const stickyTabsHeight = useRef(0);
  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (event) => {
      const offset = Math.max(0, event.contentOffset.y);
      scrollOffset.set(offset);
      const compact = compactMode.get() ? offset > 2 : offset >= 8;
      compactMode.set(compact);
    },
  });
  useAnimatedReaction(
    () => compactMode.get(),
    (compact, previous) => {
      if (compact !== previous) scheduleOnRN(setCompactTabs, compact);
    }
  );
  const scrollingTitleStyle = useAnimatedStyle(() => ({
    opacity: 1 - Math.min(scrollOffset.get() / 32, 1),
  }));
  const stickyTabsStyle = useAnimatedStyle(() => {
    const progress = Math.min(scrollOffset.get() / 14, 1);
    const centerOffset = stickyTabCenterOffset.get() * progress;
    return {
      paddingLeft: HEADER_GUTTER + progress * STICKY_BACK_SPACE,
      paddingTop: HEADER_TAB_PADDING + centerOffset,
      paddingBottom: HEADER_TAB_PADDING - centerOffset,
    };
  });

  useEffect(() => {
    if (!hasStickyTabs) {
      scrollOffset.set(0);
      compactMode.set(false);
    }
  }, [hasStickyTabs, scrollOffset, compactMode]);

  const [foreground, muted, accent, warning, background, accentForeground, overlay] = useThemeColor(
    ["foreground", "muted", "accent", "warning", "background", "accent-foreground", "overlay"]
  );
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
  } = useTransactionForm({ initialPocketId, initialType, transaction });
  const pocketOptions = availablePockets.map((pocket) => ({
    pocket,
    balance: isGoal ? getPocketSavings(pocket, base.goals).available : pocket.balance,
  }));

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
    const stickyInset = hasStickyTabs ? stickyTabsHeight.current : 0;
    const above = field.top < visible.top + stickyInset + margin;
    const below = field.bottom > visible.bottom - margin;
    if (!above && !below) return;

    const contentTop = content.getBoundingClientRect().top;
    const offset =
      above || field.height + margin * 2 > visible.height - stickyInset
        ? field.top - contentTop - stickyInset - margin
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
            <PocketChoiceCarousel
              isRequired
              label={pocketLabel}
              prefix={currencyPrefix}
              entries={pocketOptions}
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
            <ArthanaInlineFeedback variant="error">
              {t(
                pocket.balance == null
                  ? "transactions.add.transfer_missing_balance"
                  : "transactions.add.transfer_insufficient_balance"
              )}
            </ArthanaInlineFeedback>
          ) : null}
          {isGoal && pocket && !sameFunding && (
            <ArthanaInlineFeedback
              accessibilityRole={undefined}
              accessibilityLiveRegion="polite"
              variant={goalExcess > 0 ? "error" : "info"}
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
            </ArthanaInlineFeedback>
          )}
          {hasLoadError && (
            <ArthanaInlineFeedback
              variant="error"
              containerClassName="items-stretch gap-2"
              action={
                <ArthanaButton variant="secondary" size="md" onPress={retry}>
                  {t("transactions.add.retry")}
                </ArthanaButton>
              }
            >
              {t("transactions.add.pockets_load_error")}
            </ArthanaInlineFeedback>
          )}
        </View>

        {isTransfer && (
          <View className="gap-2">
            <PocketChoiceCarousel
              isRequired
              label={t("transactions.add.destination_pocket")}
              prefix={currencyPrefix}
              entries={pocketOptions.filter(({ pocket }) => pocket.id !== pocketId)}
              value={destination?.id ?? null}
              onValueChange={(value) => {
                dismissInputs();
                setDestinationId(value);
              }}
            />
            {transferSavings > 0 && destination && !historicalSavingsUnavailable && (
              <ArthanaInlineFeedback>
                {t("transactions.add.transfer_savings", {
                  amount: formatRupiahDisplay(transferSavings, currencyPrefix),
                })}
              </ArthanaInlineFeedback>
            )}
            {!transaction && hasSaveError && (
              <ArthanaInlineFeedback variant="error">
                {t("transactions.add.transfer_save_error")}
              </ArthanaInlineFeedback>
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
              <ArthanaInlineFeedback variant="error">
                {t("goals.contribution.save_error")}
              </ArthanaInlineFeedback>
            )}
          </View>
        )}

        {isExpense && (
          <ArthanaFieldTrigger
            accessibilityLabel={t("transactions.add.expense_category")}
            accessibilityValue={{
              text: categorySummary ? `${subcategoryLabel}, ${categorySummary}` : subcategoryLabel,
            }}
            className="gap-3"
            onPress={() => {
              dismissInputs();
              setIsCategorySheetOpen(true);
            }}
          >
            <ArthanaIcon name={subcategoryIcon} size={20} color={subcategoryId ? accent : muted} />
            <View className="min-w-0 flex-1 gap-0.5">
              <ArthanaFieldTrigger.Value
                isPlaceholder={!subcategoryId}
                multiline={Boolean(categorySummary)}
              >
                {subcategoryLabel}
              </ArthanaFieldTrigger.Value>
              {categorySummary && <Text className="text-xs text-muted">{categorySummary}</Text>}
            </View>
            <ArthanaIcon name="chevronDown" size={18} color={muted} />
          </ArthanaFieldTrigger>
        )}

        <ArthanaTextField
          ref={noteRef}
          accessibilityLabel={t("transactions.add.note")}
          prefixIcon="documentText"
          placeholder={t("transactions.add.note_placeholder")}
          value={note}
          onChangeText={(value) => {
            setHasSaveError(false);
            setNote(value);
          }}
          onFocus={() => {
            setIsNoteFocused(true);
            closeKeypad();
            if (useTabletColumns || useAndroidKeyboardInsets) {
              revealFocusedNote();
            } else {
              scrollRef.current?.scrollToEnd();
            }
          }}
          onBlur={() => setIsNoteFocused(false)}
          maxLength={80}
          multiline
          submitBehavior="newline"
        />

        {missingBudget && (
          <ArthanaInlineFeedback variant={unbudgetedPastExpense ? "info" : "error"}>
            {t(
              unbudgetedPastExpense
                ? "transactions.past_expense_without_budget"
                : "transactions.budget_period_unavailable"
            )}
          </ArthanaInlineFeedback>
        )}
        {historicalSavingsUnavailable && (
          <ArthanaInlineFeedback variant="error">
            {t("transactions.add.goal_funds_unavailable_on_date")}
          </ArthanaInlineFeedback>
        )}
        {hasSaveError && (transaction || (!isGoal && !isTransfer)) && (
          <ArthanaInlineFeedback variant="error">
            {t(transaction ? "transactions.edit.error" : "transactions.add.save_error")}
          </ArthanaInlineFeedback>
        )}

        {isExpense && (
          <View className="gap-2 px-1">
            <View className="min-h-11 flex-row items-center gap-3">
              <ArthanaIcon name="bolt" size={19} color={isImpulsive ? warning : muted} />
              <Text className="flex-1 text-sm font-medium text-foreground">
                {t("transactions.add.impulsive")}
              </Text>
              <ArthanaSwitch
                accessibilityLabel={t("transactions.add.impulsive")}
                isSelected={isImpulsive}
                onSelectedChange={setImpulsiveOverride}
              />
            </View>
            {overLimit && (
              <View className="flex-row items-start gap-2 rounded-xl bg-warning/10 p-3">
                <ArthanaIcon name="alertCircle" size={16} color={warning} />
                <ArthanaInlineFeedback variant="warning" className="flex-1 text-foreground">
                  {t("transactions.add.over_limit")}
                </ArthanaInlineFeedback>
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
        prominentForegroundColor: accentForeground,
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
  const amountKeypad = keypad && <ArthanaCurrencyKeypad {...keypad} />;

  return (
    // Keep the area exposed by keyboard avoidance neutral. The visible header
    // and form surfaces paint their own backgrounds.
    <View className="flex-1 bg-white dark:bg-black">
      <StatusBar style={lightStatusBarContent ? "light" : "dark"} />
      <View className="flex-1">
        {hasStickyTabs ? (
          <View className="bg-accent" style={{ height: insets.top }} />
        ) : (
          <TransactionEntryHeader
            onBack={goBack}
            tabletLayout={useTabletColumns}
            editing={!!transaction}
          />
        )}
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
            <View className="min-h-0 flex-1 bg-background" style={horizontalInsets}>
              <View
                className="min-h-0 w-full max-w-5xl flex-1 flex-row items-stretch gap-6 self-center px-8 pt-3"
                style={{ paddingBottom: Math.max(insets.bottom, 20) }}
              >
                <View className="min-h-0 w-[38%] overflow-hidden rounded-[28px] bg-accent">
                  <ArthanaScrollShadow className="flex-1" color={accent}>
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
                          className="px-4 text-center text-sm font-semibold text-accent-foreground"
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
                  </ArthanaScrollShadow>
                </View>

                <View className="min-h-0 min-w-0 flex-1 gap-3">
                  {!transaction && (
                    <TransactionTypeTabs type={type} onTypeChange={changeType} fullWidth />
                  )}
                  <View className="min-h-0 flex-1 overflow-hidden rounded-[28px] border border-border bg-overlay">
                    <ArthanaScrollShadow
                      className="min-h-0 flex-1"
                      color={overlay}
                      isEnabled={!isNoteFocused}
                    >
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
                    </ArthanaScrollShadow>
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
              {/* A top fade would cover the transition between the accent and overlay surfaces. */}
              <ArthanaScrollShadow
                className="min-h-0 flex-1 bg-accent"
                color={overlay}
                visibility="bottom"
                isEnabled={!isNoteFocused}
              >
                <Animated.ScrollView
                  ref={scrollRef}
                  bounces={false}
                  showsVerticalScrollIndicator={false}
                  keyboardShouldPersistTaps="handled"
                  className="min-h-0 flex-1"
                  contentContainerStyle={{ flexGrow: 1 }}
                  stickyHeaderIndices={hasStickyTabs ? [1] : undefined}
                  onScroll={hasStickyTabs ? scrollHandler : undefined}
                  scrollEventThrottle={16}
                  onLayout={() => {
                    if (useAndroidKeyboardInsets) {
                      revealFocusedNote();
                    } else if (noteRef.current?.isFocused()) {
                      scrollRef.current?.scrollToEnd();
                    }
                  }}
                  onContentSizeChange={useAndroidKeyboardInsets ? revealFocusedNote : undefined}
                >
                  {hasStickyTabs && (
                    <Animated.View style={scrollingTitleStyle}>
                      <TransactionEntryHeader onBack={goBack} tabletLayout={false} scrollingTitle />
                    </Animated.View>
                  )}
                  {hasStickyTabs && (
                    <View
                      className="bg-accent"
                      style={horizontalInsets}
                      onLayout={({ nativeEvent }) => {
                        const height = nativeEvent.layout.height;
                        stickyTabsHeight.current = height;
                        // Shift the track without changing total row height or scroll geometry.
                        stickyTabCenterOffset.set(
                          Math.max(
                            -HEADER_TAB_PADDING,
                            Math.min(HEADER_TAB_PADDING, APP_BAR_CONTENT_CENTER - height / 2)
                          )
                        );
                      }}
                    >
                      <Animated.View
                        className={`w-full pr-5 ${compactTabs ? "items-center" : "items-start"}`}
                        style={stickyTabsStyle}
                      >
                        <TransactionTypeTabs type={type} onTypeChange={changeType} adaptive />
                      </Animated.View>
                    </View>
                  )}
                  <View className="grow" style={horizontalInsets}>
                    <View className="w-full max-w-xl grow self-center">{amountInput}</View>
                  </View>
                  <View
                    className="overflow-hidden rounded-t-[28px] bg-overlay"
                    style={horizontalInsets}
                  >
                    {details}
                  </View>
                </Animated.ScrollView>
              </ArthanaScrollShadow>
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
        {hasStickyTabs && (
          <View
            pointerEvents="box-none"
            className="absolute z-20 h-14 justify-center pt-2"
            style={{ top: insets.top, left: insets.left + HEADER_GUTTER }}
          >
            <ArthanaIconButton
              icon="back"
              variant="on-accent"
              size="sm"
              accessibilityLabel={t("transactions.add.close")}
              onPress={goBack}
            />
          </View>
        )}
      </View>
      {isCategorySheetOpen && (
        <TransactionCategorySheet
          category={subcategoryId}
          budgetMethod={budgetMethod}
          onDismissed={(selection) => {
            setIsCategorySheetOpen(false);
            if (selection) setSubcategoryId(selection);
          }}
        />
      )}
      <GoalBudgetDialog
        warning={budgetWarning}
        onDismiss={() => setBudgetWarning(undefined)}
        onConfirm={(goalBudget) => save({ goalBudget })}
      />
      <ArthanaDialog
        isOpen={!!expenseWarning}
        presentation="modal"
        onOpenChange={(open) => {
          if (!open) setExpenseWarning(undefined);
        }}
        title={t(
          expenseWarning?.negativeBalance != null
            ? "transactions.add.negative_balance_title"
            : "transactions.add.savings_title"
        )}
        description={
          expenseWarning &&
          [
            expenseWarning.negativeBalance !== null &&
              t("transactions.add.negative_balance_warning", {
                amount: formatRupiahDisplay(expenseWarning.negativeBalance, currencyPrefix),
                pocket: pocket?.name,
              }),
            expenseWarning.savingsUsed > 0 &&
              t("transactions.add.savings_warning", {
                amount: formatRupiahDisplay(expenseWarning.savingsUsed, currencyPrefix),
                pocket: pocket?.name,
              }),
            expenseWarning.goalSavingsUsed > 0 &&
              t("goals.contribution.spending_warning", {
                amount: formatRupiahDisplay(expenseWarning.goalSavingsUsed, currencyPrefix),
              }),
          ]
            .filter(Boolean)
            .join(" ")
        }
        cancelLabel={t("transactions.add.edit_draft")}
        confirmLabel={t("transactions.add.save_anyway")}
        onConfirm={() => {
          if (expenseWarning) void save({ expenseFunding: expenseWarning });
        }}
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
