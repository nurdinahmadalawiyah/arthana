import { useState } from "react";
import { Pressable, Text, View, useWindowDimensions, type ColorValue } from "react-native";
import { useTranslation } from "react-i18next";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { AppBarWrapper } from "@/shared/components/layout";
import {
  ArthanaCalendar,
  ArthanaIcon,
  ArthanaTab,
  formatCalendarDate,
} from "@/shared/components/ui";
import { TRANSACTION_TYPES, type TransactionType } from "../../domain/transactionConfig";

// Reserve room for the app bar padding, back button, and gap on short screens.
const COMPACT_APP_BAR_GUTTER = 84;

const TRANSACTION_TYPE_ICONS = {
  expense: "expenseArrow",
  income: "incomeArrow",
  transfer: "transfer",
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

  return (
    <ArthanaTab
      trackVariant="surface"
      preferredTabWidth={fullWidth ? "fill" : 100}
      items={TRANSACTION_TYPES.map((value) => ({
        value,
        label: t(`transactions.summary.${value}`),
        iconName: TRANSACTION_TYPE_ICONS[value],
      }))}
      value={type}
      onValueChange={onTypeChange}
      accessibilityLabel={t("transactions.filters.type")}
    />
  );
}

export function TransactionEntryHeader({
  type,
  onTypeChange,
  onBack,
  tabletLayout,
}: TransactionTypeTabsProps & { onBack: () => void; tabletLayout: boolean }) {
  const { t } = useTranslation();
  const { width, height } = useWindowDimensions();
  const { top, left, right } = useSafeAreaInsets();
  const compact = !tabletLayout && height < 500;
  const horizontalInsets = { paddingLeft: left, paddingRight: right };
  const typeTabs = <TransactionTypeTabs type={type} onTypeChange={onTypeChange} />;

  return (
    <>
      <View
        className={tabletLayout ? undefined : "bg-accent"}
        style={{ ...horizontalInsets, paddingTop: top }}
      >
        <AppBarWrapper
          title={compact ? undefined : t("transactions.add.title")}
          titleColor={tabletLayout ? undefined : "#FFFFFF"}
          showLogo={false}
          onBackPress={onBack}
          backButtonVariant={tabletLayout ? undefined : "on-accent"}
          backAccessibilityLabel={t("transactions.add.close")}
          className={tabletLayout ? "px-8" : "px-5"}
          rightElement={
            compact ? (
              <View
                className="max-w-80"
                style={{ width: Math.max(0, width - left - right - COMPACT_APP_BAR_GUTTER) }}
              >
                {typeTabs}
              </View>
            ) : undefined
          }
        />
      </View>
      {!tabletLayout && !compact && (
        <View style={horizontalInsets}>
          <View className="px-5 py-2">{typeTabs}</View>
        </View>
      )}
    </>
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
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t(
          step < 0 ? "transactions.add.previous_day" : "transactions.add.next_day"
        )}
        accessibilityState={{ disabled }}
        disabled={disabled}
        onPress={() => {
          const next = new Date(`${date}T00:00:00Z`);
          next.setUTCDate(next.getUTCDate() + step);
          onDateChange(next.toISOString().slice(0, 10));
        }}
        className="h-11 w-11 items-center justify-center rounded-full active:opacity-70 disabled:opacity-35"
      >
        <ArthanaIcon name={step < 0 ? "chevronLeft" : "chevronRight"} color={iconColor} size={22} />
      </Pressable>
    );
  }

  return (
    <View className="w-full max-w-xl flex-row items-center justify-between self-center px-2 py-1">
      {dayButton(-1)}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t("transactions.add.date")}
        accessibilityValue={{ text: formattedDate }}
        accessibilityState={{ expanded: calendarOpen }}
        onPress={() => {
          onOpenCalendar();
          setMonth(date.slice(0, 7));
          setCalendarOpen(true);
        }}
        className="min-h-11 shrink flex-row items-center justify-center gap-2 rounded-full px-3 active:opacity-70"
      >
        <ArthanaIcon name="calendar" size={18} color={iconColor} />
        <Text
          accessibilityLiveRegion="polite"
          className="shrink text-center text-base font-bold"
          style={{ color: foregroundColor }}
        >
          {date === today ? t("transactions.add.today") : formattedDate}
        </Text>
      </Pressable>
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
