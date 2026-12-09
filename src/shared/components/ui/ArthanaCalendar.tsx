import { Pressable, Text, View } from "react-native";
import { useTranslation } from "react-i18next";
import { useThemeColor } from "heroui-native/hooks";
import { ArthanaIcon } from "../icons/ArthanaIcon";

export function formatCalendarDate(value: string, language: string, monthOnly = false) {
  const date = new Date(monthOnly ? `${value}-01T00:00:00Z` : `${value}T00:00:00Z`);
  return date.toLocaleDateString(language, {
    day: monthOnly ? undefined : "numeric",
    month: monthOnly ? "long" : "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

interface ArthanaCalendarProps {
  month: string;
  onMonthChange: (month: string) => void;
  onSelect: (date: string) => void;
  value: string;
  rangeEnd?: string;
  minDate?: string;
  maxDate?: string;
}

export function ArthanaCalendar({
  month,
  onMonthChange,
  onSelect,
  value,
  rangeEnd = "",
  minDate = "",
  maxDate = "",
}: ArthanaCalendarProps) {
  const { t, i18n } = useTranslation();
  const language = i18n.resolvedLanguage ?? "id";
  const foreground = useThemeColor("foreground");
  const first = new Date(`${month}-01T00:00:00Z`);
  const year = first.getUTCFullYear();
  const monthIndex = first.getUTCMonth();
  const offset = (first.getUTCDay() + 6) % 7;
  const days = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
  const weekFormat = new Intl.DateTimeFormat(language, { weekday: "short", timeZone: "UTC" });

  function monthButton(step: -1 | 1) {
    const next = new Date(Date.UTC(year, monthIndex + step, 1)).toISOString().slice(0, 7);
    const disabled = step === 1 && Boolean(maxDate && next > maxDate.slice(0, 7));
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t(step < 0 ? "calendar.previous_month" : "calendar.next_month")}
        accessibilityState={{ disabled }}
        disabled={disabled}
        className="h-11 w-11 items-center justify-center rounded-full active:bg-surface disabled:opacity-40"
        onPress={() => onMonthChange(next)}
      >
        <View style={{ transform: [{ rotate: step < 0 ? "180deg" : "0deg" }] }}>
          <ArthanaIcon name="chevronRight" color={foreground} size={18} />
        </View>
      </Pressable>
    );
  }

  return (
    <View className="rounded-2xl bg-surface-secondary p-2">
      <View className="flex-row items-center justify-between">
        {monthButton(-1)}
        <Text
          accessibilityLiveRegion="polite"
          className="flex-1 text-center text-sm font-bold text-foreground"
        >
          {formatCalendarDate(month, language, true)}
        </Text>
        {monthButton(1)}
      </View>
      <View className="flex-row">
        {Array.from({ length: 7 }, (_, index) => (
          <Text key={index} className="flex-1 py-1 text-center text-xs font-medium text-muted">
            {weekFormat.format(Date.UTC(year, monthIndex, 1 - offset + index))}
          </Text>
        ))}
      </View>
      {Array.from({ length: Math.ceil((offset + days) / 7) }, (_, week) => (
        <View key={week} className="flex-row">
          {Array.from({ length: 7 }, (_, column) => {
            const day = week * 7 + column + 1 - offset;
            if (day < 1 || day > days) return <View key={column} className="flex-1" />;
            const date = `${month}-${String(day).padStart(2, "0")}`;
            const endpoint = date === value || date === rangeEnd;
            const inRange = Boolean(value && date > value && date < rangeEnd);
            const disabled = date < minDate || Boolean(maxDate && date > maxDate);
            return (
              <Pressable
                key={column}
                accessibilityRole="button"
                accessibilityLabel={formatCalendarDate(date, language)}
                accessibilityState={{ selected: endpoint || inRange, disabled }}
                disabled={disabled}
                onPress={() => onSelect(date)}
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
  );
}
