import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { useTranslation } from "react-i18next";
import { useThemeColor } from "heroui-native/hooks";
import { ArthanaIcon } from "@/shared/components/ui";
import type { TransactionPeriod } from "../../domain/transactionConfig";

type DateRange = Extract<TransactionPeriod, { kind: "range" }>;

export function formatFilterDate(value: string, language: string, monthOnly = false) {
  const date = new Date(monthOnly ? `${value}-01T00:00:00Z` : `${value}T00:00:00Z`);
  return date.toLocaleDateString(language, {
    day: monthOnly ? undefined : "numeric",
    month: monthOnly ? "long" : "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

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
  const foreground = useThemeColor("foreground");
  const [field, setField] = useState<"from" | "to">("from");
  const [month, setMonth] = useState(range.from.slice(0, 7) || initialMonth);
  const first = new Date(`${month}-01T00:00:00Z`);
  const year = first.getUTCFullYear();
  const monthIndex = first.getUTCMonth();
  const offset = (first.getUTCDay() + 6) % 7;
  const days = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
  const weekFormat = new Intl.DateTimeFormat(language, { weekday: "short", timeZone: "UTC" });

  function selectDate(date: string) {
    if (field === "from") {
      onChange({ ...range, from: date, to: range.to < date ? "" : range.to });
      setField("to");
    } else {
      onChange({ ...range, to: date });
      if (!range.from) setField("from");
    }
  }

  function monthButton(step: -1 | 1) {
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t(
          step < 0 ? "transactions.filters.previous_month" : "transactions.filters.next_month"
        )}
        className="h-11 w-11 items-center justify-center rounded-full active:bg-surface"
        onPress={() =>
          setMonth(new Date(Date.UTC(year, monthIndex + step, 1)).toISOString().slice(0, 7))
        }
      >
        <View style={{ transform: [{ rotate: step < 0 ? "180deg" : "0deg" }] }}>
          <ArthanaIcon name="chevronRight" color={foreground} size={18} />
        </View>
      </Pressable>
    );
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
                ? formatFilterDate(range[key], language)
                : t("transactions.filters.choose_date")}
            </Text>
          </Pressable>
        ))}
      </View>
      <View className="rounded-2xl bg-surface-secondary p-2">
        <View className="flex-row items-center justify-between">
          {monthButton(-1)}
          <Text
            accessibilityLiveRegion="polite"
            className="flex-1 text-center text-sm font-bold text-foreground"
          >
            {formatFilterDate(month, language, true)}
          </Text>
          {monthButton(1)}
        </View>
        <View className="flex-row">
          {Array.from({ length: 7 }, (_, i) => (
            <Text key={i} className="flex-1 py-1 text-center text-xs font-medium text-muted">
              {weekFormat.format(Date.UTC(year, monthIndex, 1 - offset + i))}
            </Text>
          ))}
        </View>
        {Array.from({ length: Math.ceil((offset + days) / 7) }, (_, week) => (
          <View key={week} className="flex-row">
            {Array.from({ length: 7 }, (_, column) => {
              const day = week * 7 + column + 1 - offset;
              if (day < 1 || day > days) return <View key={column} className="flex-1" />;
              const date = `${month}-${String(day).padStart(2, "0")}`;
              const endpoint = date === range.from || date === range.to;
              const inRange = Boolean(range.from && date > range.from && date < range.to);
              const disabled = field === "to" && date < range.from;
              return (
                <Pressable
                  key={column}
                  accessibilityRole="button"
                  accessibilityLabel={formatFilterDate(date, language)}
                  accessibilityState={{ selected: endpoint || inRange, disabled }}
                  disabled={disabled}
                  onPress={() => selectDate(date)}
                  className={`min-h-11 flex-1 items-center justify-center ${endpoint ? "rounded-xl bg-accent" : inRange ? "bg-accent-soft" : ""} ${disabled ? "opacity-40" : ""}`}
                >
                  <Text
                    className={`text-sm font-medium ${endpoint ? "text-accent-foreground" : "text-foreground"}`}
                  >
                    {day}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        ))}
      </View>
    </View>
  );
}
