import { useState, type ReactNode } from "react";
import { Pressable, Text, View } from "react-native";
import { useTranslation } from "react-i18next";
import { useThemeColor } from "heroui-native/hooks";
import { ArthanaIcon } from "../icons/ArthanaIcon";
import { ArthanaDialog, type ArthanaDialogProps } from "./ArthanaDialog";

const MAX_DAY_MARKER_SIZE = 36;

export function formatCalendarDate(value: string, language: string, monthOnly = false) {
  const date = new Date(monthOnly ? `${value}-01T00:00:00Z` : `${value}T00:00:00Z`);
  return date.toLocaleDateString(language, {
    day: monthOnly ? undefined : "numeric",
    month: monthOnly ? "long" : "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

export interface ArthanaCalendarProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;
  header?: ReactNode;
  cancelVariant?: ArthanaDialogProps["cancelVariant"];
  confirmation?: {
    label: string;
    onConfirm: () => void;
    isDisabled?: boolean;
  };
  month: string;
  onMonthChange: (month: string) => void;
  onSelect: (date: string) => void;
  value: string;
  rangeEnd?: string;
  minDate?: string;
  maxDate?: string;
}

export function ArthanaCalendar({
  isOpen,
  onOpenChange,
  title,
  header,
  cancelVariant = "danger-soft",
  confirmation,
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
  const [dayMarkerSize, setDayMarkerSize] = useState(MAX_DAY_MARKER_SIZE);
  const markerStyle = {
    width: dayMarkerSize,
    height: dayMarkerSize,
  };
  const first = new Date(`${month}-01T00:00:00Z`);
  const year = first.getUTCFullYear();
  const monthIndex = first.getUTCMonth();
  const offset = (first.getUTCDay() + 6) % 7;
  const days = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
  const weekFormat = new Intl.DateTimeFormat(language, { weekday: "short", timeZone: "UTC" });
  const hasRange = Boolean(value && rangeEnd > value);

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

  const calendar = (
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
      <View
        className="flex-row"
        onLayout={({ nativeEvent: { layout } }) => {
          if (layout.width > 0) {
            setDayMarkerSize(Math.min(MAX_DAY_MARKER_SIZE, Math.floor((layout.width / 7) * 0.85)));
          }
        }}
      >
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
            const isStart = date === value;
            const isEnd = date === rangeEnd;
            const endpoint = isStart || isEnd;
            const inRange = hasRange && date > value && date < rangeEnd;
            const roundRangeStart = !isStart && (column === 0 || day === 1);
            const roundRangeEnd = !isEnd && (column === 6 || day === days);
            const disabled = date < minDate || Boolean(maxDate && date > maxDate);
            return (
              <Pressable
                key={column}
                accessibilityRole="button"
                accessibilityLabel={formatCalendarDate(date, language)}
                accessibilityState={{ selected: endpoint || inRange, disabled }}
                disabled={disabled}
                onPress={() => {
                  onSelect(date);
                  if (!confirmation) onOpenChange(false);
                }}
                className={`min-h-11 flex-1 items-center justify-center ${disabled ? "opacity-40" : ""}`}
              >
                <View className="w-full items-center">
                  {hasRange && (endpoint || inRange) && (
                    <View
                      aria-hidden
                      pointerEvents="none"
                      className={`absolute inset-y-0 overflow-hidden bg-accent-soft ${roundRangeStart ? "rounded-s-full" : ""} ${roundRangeEnd ? "rounded-e-full" : ""}`}
                      style={{ start: isStart ? "50%" : 0, end: isEnd ? "50%" : 0 }}
                    />
                  )}
                  <View className="items-center justify-center" style={markerStyle}>
                    {endpoint && (
                      <View
                        aria-hidden
                        pointerEvents="none"
                        className="absolute inset-0 overflow-hidden rounded-full bg-accent"
                      />
                    )}
                    <Text
                      className={`text-sm font-medium ${endpoint ? "text-accent-foreground" : "text-foreground"}`}
                    >
                      {day}
                    </Text>
                  </View>
                </View>
              </Pressable>
            );
          })}
        </View>
      ))}
    </View>
  );

  return (
    <ArthanaDialog
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      presentation="modal"
      title={title ?? t("calendar.choose_date")}
      cancelLabel={t("calendar.cancel")}
      cancelVariant={cancelVariant}
      cancelSize="sm"
      confirmLabel={confirmation?.label}
      confirmSize="sm"
      onConfirm={confirmation?.onConfirm}
      isConfirmDisabled={confirmation?.isDisabled}
    >
      {header}
      {calendar}
    </ArthanaDialog>
  );
}
