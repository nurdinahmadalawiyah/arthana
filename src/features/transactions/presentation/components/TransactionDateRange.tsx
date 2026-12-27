import { formatCalendarDate } from "@/core/utils/date";
import { useState } from "react";
import { Text, View } from "react-native";
import { useTranslation } from "react-i18next";
import { ArthanaCalendar, ArthanaFieldTrigger } from "@/shared/components/ui";
import type { TransactionPeriod } from "../../domain/transactionConfig";

type DateRange = Extract<TransactionPeriod, { kind: "range" }>;
type DateRangeField = "from" | "to";

export function TransactionDateRange({
  range,
  initialMonth,
  onChange,
}: {
  range: DateRange;
  initialMonth: string;
  onChange: (range: DateRange) => void;
}) {
  const { t, i18n } = useTranslation();
  const language = i18n.resolvedLanguage ?? "id";
  const [field, setField] = useState<DateRangeField>("from");
  const [isOpen, setIsOpen] = useState(false);
  const [month, setMonth] = useState(range.from.slice(0, 7) || initialMonth);
  const [draftRange, setDraftRange] = useState(range);
  const hasValidRange = Boolean(
    draftRange.from && draftRange.to && draftRange.from <= draftRange.to
  );

  function focusField(key: DateRangeField, dates: DateRange) {
    const nextField = dates.from ? key : "from";
    const date = dates[nextField] || dates.from || dates.to;
    setField(nextField);
    setMonth(date ? date.slice(0, 7) : initialMonth);
  }

  function openPicker(key: DateRangeField) {
    setDraftRange(range);
    focusField(key, range);
    setIsOpen(true);
  }

  function selectDate(date: string) {
    if (field === "from") {
      setDraftRange((current) => ({
        ...current,
        from: date,
        to: current.to < date ? "" : current.to,
      }));
      setField("to");
    } else {
      setDraftRange((current) => ({ ...current, to: date }));
    }
  }

  function dateFields(
    dates: DateRange,
    onPressField: (key: DateRangeField) => void,
    activeField?: DateRangeField
  ) {
    return (
      <View className="flex-row gap-2">
        {(["from", "to"] as const).map((key) => {
          const label = t(`transactions.filters.${key}`);
          const dateLabel = dates[key]
            ? formatCalendarDate(dates[key], language)
            : t("transactions.filters.choose_date");
          const selected = key === activeField;
          return (
            <ArthanaFieldTrigger
              key={key}
              accessibilityRole="button"
              accessibilityLabel={label}
              accessibilityValue={{ text: dateLabel }}
              accessibilityState={activeField ? { selected } : undefined}
              className={`flex-1 justify-center gap-1 border ${selected ? "border-accent-soft-foreground" : "border-transparent"}`}
              onPress={() => onPressField(key)}
            >
              <Text className="text-xs font-medium text-muted">{label}</Text>
              <Text
                className={`text-sm ${dates[key] ? "text-foreground" : "text-field-placeholder"}`}
              >
                {dateLabel}
              </Text>
            </ArthanaFieldTrigger>
          );
        })}
      </View>
    );
  }

  return (
    <View className="gap-2">
      {dateFields(range, openPicker)}
      <ArthanaCalendar
        isOpen={isOpen}
        onOpenChange={setIsOpen}
        title={t(field === "from" ? "calendar.choose_start_date" : "calendar.choose_end_date")}
        header={dateFields(draftRange, (key) => focusField(key, draftRange), field)}
        confirmation={{
          label: t("calendar.apply_range"),
          onConfirm: () => onChange(draftRange),
          isDisabled: !hasValidRange,
        }}
        month={month}
        onMonthChange={setMonth}
        value={draftRange.from}
        rangeEnd={draftRange.to}
        minDate={field === "to" ? draftRange.from : undefined}
        onSelect={selectDate}
      />
    </View>
  );
}
