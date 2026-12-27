import { useThemeColor } from "heroui-native/hooks";
import { ArthanaFieldTrigger } from "@/shared/components/ui/ArthanaFieldLayout";
import { formatCalendarDate, shiftCalendarDate } from "@/core/utils/date";
import { useState } from "react";
import { View, useWindowDimensions, type ColorValue } from "react-native";
import { useTranslation } from "react-i18next";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { AppBarWrapper } from "@/shared/components/layout";
import {
  ArthanaIconButton,
  ArthanaCalendar,
  ArthanaIcon,
  ArthanaTab,
} from "@/shared/components/ui";
import { TRANSACTION_TYPES, type TransactionType } from "../../domain/transactionConfig";

const TRANSACTION_TYPE_ICONS = {
  expense: "expenseArrow",
  income: "incomeArrow",
  transfer: "transfer",
  goal: "goalsOutline",
} as const;

interface TransactionTypeTabsProps {
  type: TransactionType;
  onTypeChange: (type: TransactionType) => void;
}

export function TransactionTypeTabs({
  type,
  onTypeChange,
  fullWidth = false,
}: TransactionTypeTabsProps & { fullWidth?: boolean }) {
  const { t } = useTranslation();
  const { width } = useWindowDimensions();
  const { left, right } = useSafeAreaInsets();
  const showTabIcons = width - left - right >= 380;

  return (
    <View className={fullWidth ? "w-full" : "w-full max-w-120"}>
      <ArthanaTab
        trackVariant="surface"
        preferredTabWidth="fill"
        triggerClassName="min-h-9"
        items={TRANSACTION_TYPES.map((value) => ({
          value,
          label: t(
            value === "goal" ? "transactions.filters.goal" : `transactions.summary.${value}`
          ),
          iconName: showTabIcons ? TRANSACTION_TYPE_ICONS[value] : undefined,
        }))}
        value={type}
        onValueChange={onTypeChange}
        accessibilityLabel={t("transactions.filters.type")}
      />
    </View>
  );
}

export function TransactionEntryHeader({
  type,
  onTypeChange,
  onBack,
  tabletLayout,
  editing = false,
}: TransactionTypeTabsProps & { onBack: () => void; tabletLayout: boolean; editing?: boolean }) {
  const { t } = useTranslation();
  const { top, left, right } = useSafeAreaInsets();
  const accentForeground = useThemeColor("accent-foreground");

  return (
    <View
      className={tabletLayout ? undefined : "bg-accent"}
      style={{ paddingTop: top, paddingLeft: left, paddingRight: right }}
    >
      <AppBarWrapper
        title={t(editing ? "transactions.edit.title" : "transactions.add.title")}
        titleColor={tabletLayout ? undefined : accentForeground}
        showLogo={false}
        onBackPress={onBack}
        backButtonVariant={tabletLayout ? undefined : "on-accent"}
        backAccessibilityLabel={t(editing ? "transactions.detail.back" : "transactions.add.close")}
        className={tabletLayout ? "px-8" : "px-5"}
      />
      {!tabletLayout && !editing && (
        <View className="mx-auto w-full max-w-5xl items-start px-5 py-2">
          <TransactionTypeTabs type={type} onTypeChange={onTypeChange} />
        </View>
      )}
    </View>
  );
}

export function TransactionDayPicker({
  date,
  today,
  foregroundColor,
  iconColor,
  onDateChange,
  onOpenCalendar,
}: {
  date: string;
  today: string;
  foregroundColor: ColorValue;
  iconColor: ColorValue;
  onDateChange: (date: string) => void;
  onOpenCalendar: () => void;
}) {
  const { t, i18n } = useTranslation();
  const [month, setMonth] = useState(date.slice(0, 7));
  const [calendarOpen, setCalendarOpen] = useState(false);
  const formattedDate = formatCalendarDate(date, i18n.resolvedLanguage ?? "id");

  function dayButton(step: -1 | 1) {
    const disabled = step === 1 && date >= today;
    return (
      <ArthanaIconButton
        icon={step < 0 ? "chevronLeft" : "chevronRight"}
        variant="ghost"
        size="lg"
        iconColor={iconColor}
        accessibilityRole="button"
        accessibilityLabel={t(
          step < 0 ? "transactions.add.previous_day" : "transactions.add.next_day"
        )}
        accessibilityState={{ disabled }}
        disabled={disabled}
        onPress={() => {
          onDateChange(shiftCalendarDate(date, step));
        }}
        className="active:bg-transparent active:opacity-70 disabled:opacity-35"
      />
    );
  }

  return (
    <View className="w-full max-w-xl flex-row items-center justify-between self-center px-2 py-1">
      {dayButton(-1)}
      <ArthanaFieldTrigger
        variant="compact"
        accessibilityRole="button"
        accessibilityLabel={t("transactions.add.date")}
        accessibilityValue={{ text: formattedDate }}
        accessibilityState={{ expanded: calendarOpen }}
        onPress={() => {
          onOpenCalendar();
          setMonth(date.slice(0, 7));
          setCalendarOpen(true);
        }}
      >
        <ArthanaIcon name="calendar" size={18} color={iconColor} />
        <ArthanaFieldTrigger.Value
          accessibilityLiveRegion="polite"
          className="shrink text-center font-bold"
          style={{ color: foregroundColor }}
        >
          {date === today ? t("transactions.add.today") : formattedDate}
        </ArthanaFieldTrigger.Value>
      </ArthanaFieldTrigger>
      {dayButton(1)}

      {calendarOpen && (
        <ArthanaCalendar
          isOpen
          onOpenChange={setCalendarOpen}
          month={month}
          onMonthChange={setMonth}
          value={date}
          maxDate={today}
          onSelect={onDateChange}
        />
      )}
    </View>
  );
}
