import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { useTranslation } from "react-i18next";
import { ArthanaCalendar, formatCalendarDate } from "@/shared/components/ui";
import type { TransactionPeriod } from "../../domain/transactionConfig";

type DateRange = Extract<TransactionPeriod, { kind: "range" }>;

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
  const [field, setField] = useState<"from" | "to">("from");
  const [month, setMonth] = useState(range.from.slice(0, 7) || initialMonth);

  function selectDate(date: string) {
    if (field === "from") {
      onChange({ ...range, from: date, to: range.to < date ? "" : range.to });
      setField("to");
    } else {
      onChange({ ...range, to: date });
      if (!range.from) setField("from");
    }
  }

  return (
    <View className="gap-2">
      <View className="flex-row gap-2">
        {(["from", "to"] as const).map((key) => (
          <Pressable
            key={key}
            accessibilityRole="button"
            accessibilityState={{ selected: key === field }}
            className={`min-h-12 flex-1 justify-center gap-1 rounded-field border bg-default px-3 py-2 ${key === field ? "border-accent-soft-foreground" : "border-transparent"}`}
            onPress={() => {
              setField(key);
              const value = range[key] || range.from;
              if (value) setMonth(value.slice(0, 7));
            }}
          >
            <Text className="text-xs font-medium text-muted">
              {t(`transactions.filters.${key}`)}
            </Text>
            <Text
              className={`text-sm ${range[key] ? "text-foreground" : "text-field-placeholder"}`}
            >
              {range[key]
                ? formatCalendarDate(range[key], language)
                : t("transactions.filters.choose_date")}
            </Text>
          </Pressable>
        ))}
      </View>
      <ArthanaCalendar
        month={month}
        onMonthChange={setMonth}
        value={range.from}
        rangeEnd={range.to}
        minDate={field === "to" ? range.from : undefined}
        onSelect={selectDate}
      />
    </View>
  );
}
