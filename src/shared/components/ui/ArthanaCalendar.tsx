import { useState, type ReactNode } from "react";
import { Pressable, Text, View } from "react-native";
import { useTranslation } from "react-i18next";
import { useThemeColor } from "heroui-native/hooks";
import { ArthanaIcon } from "../icons/ArthanaIcon";
import { ArthanaDialog, type ArthanaDialogProps } from "./ArthanaDialog";

const MAX_DAY_MARKER_SIZE = 36;
const YEARS_PER_PAGE = 12;

type CalendarPicker = { kind: "year"; page: number } | { kind: "month"; year: number };

function formatYearMonth(year: number, month: number) {
  return `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}`;
}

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
  const [picker, setPicker] = useState<CalendarPicker | null>(null);
  const markerStyle = {
    width: dayMarkerSize,
    height: dayMarkerSize,
  };
  const first = new Date(`${month}-01T00:00:00Z`);
  const year = first.getUTCFullYear();
  const monthIndex = first.getUTCMonth();
  const offset = (first.getUTCDay() + 6) % 7;
  const end = new Date(first);
  end.setUTCMonth(monthIndex + 1, 0);
  const days = end.getUTCDate();
  const weekFormat = new Intl.DateTimeFormat(language, { weekday: "short", timeZone: "UTC" });
  const hasRange = Boolean(value && rangeEnd > value);
  const minMonth = minDate.slice(0, 7) || "0001-01";
  const maxMonth = maxDate.slice(0, 7) || "9999-12";
  const minYear = Number(minMonth.slice(0, 4));
  const maxYear = Number(maxMonth.slice(0, 4));
  const lastYearPage = Math.floor((maxYear - minYear) / YEARS_PER_PAGE);
  const selectedYearPage = Math.floor((year - minYear) / YEARS_PER_PAGE);
  const visibleYearPage = Math.max(
    0,
    Math.min(lastYearPage, picker?.kind === "year" ? picker.page : selectedYearPage)
  );
  const firstVisibleYear = minYear + visibleYearPage * YEARS_PER_PAGE;
  const lastVisibleYear = Math.min(maxYear, firstVisibleYear + YEARS_PER_PAGE - 1);
  const monthPickerYear = Math.max(
    minYear,
    Math.min(maxYear, picker?.kind === "month" ? picker.year : year)
  );
  const monthFormat = new Intl.DateTimeFormat(language, { month: "short", timeZone: "UTC" });
  const pickerTitle = picker
    ? t(picker.kind === "year" ? "calendar.choose_year" : "calendar.choose_month")
    : undefined;
  const choices =
    picker?.kind === "year"
      ? Array.from({ length: Math.max(0, lastVisibleYear - firstVisibleYear + 1) }, (_, index) => {
          const option = firstVisibleYear + index;
          return {
            month: formatYearMonth(option, monthIndex + 1),
            label: String(option),
            accessibilityLabel: String(option),
            selected: option === year,
            disabled: false,
          };
        })
      : picker?.kind === "month"
        ? Array.from({ length: 12 }, (_, index) => {
            const option = formatYearMonth(monthPickerYear, index + 1);
            return {
              month: option,
              label: monthFormat.format(new Date(`${option}-01T00:00:00Z`)),
              accessibilityLabel: formatCalendarDate(option, language, true),
              selected: option === month,
              disabled: option < minMonth || option > maxMonth,
            };
          })
        : [];

  function handleOpenChange(open: boolean) {
    if (!open) setPicker(null);
    onOpenChange(open);
  }

  function selectMonth(candidate: string) {
    onMonthChange(candidate < minMonth ? minMonth : candidate > maxMonth ? maxMonth : candidate);
    setPicker(null);
  }

  function navigationButton(step: -1 | 1) {
    let label: string;
    let disabled: boolean;
    let onPress: () => void;

    switch (picker?.kind) {
      case "year": {
        const nextPage = visibleYearPage + step;
        label = t(step < 0 ? "calendar.previous_years" : "calendar.next_years");
        disabled = nextPage < 0 || nextPage > lastYearPage;
        onPress = () => setPicker({ kind: "year", page: nextPage });
        break;
      }
      case "month": {
        const nextYear = monthPickerYear + step;
        label = t(step < 0 ? "calendar.previous_year" : "calendar.next_year");
        disabled = nextYear < minYear || nextYear > maxYear;
        onPress = () => setPicker({ kind: "month", year: nextYear });
        break;
      }
      default: {
        const next = new Date(first);
        next.setUTCMonth(monthIndex + step);
        const nextYear = next.getUTCFullYear();
        const nextMonth = formatYearMonth(nextYear, next.getUTCMonth() + 1);
        label = t(step < 0 ? "calendar.previous_month" : "calendar.next_month");
        disabled =
          nextYear < minYear || nextYear > maxYear || nextMonth < minMonth || nextMonth > maxMonth;
        onPress = () => onMonthChange(nextMonth);
      }
    }

    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityState={{ disabled }}
        disabled={disabled}
        className="h-11 w-11 items-center justify-center rounded-full active:bg-surface disabled:opacity-40"
        onPress={onPress}
      >
        <View style={{ transform: [{ rotate: step < 0 ? "180deg" : "0deg" }] }}>
          <ArthanaIcon name="chevronRight" color={foreground} size={18} />
        </View>
      </Pressable>
    );
  }

  function pickerButton(
    label: string,
    displayValue: string,
    onPress: () => void,
    expanded = false
  ) {
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityLiveRegion="polite"
        accessibilityState={{ expanded }}
        accessibilityValue={{ text: displayValue }}
        className="min-h-11 items-center justify-center rounded-full px-2 active:bg-surface"
        onPress={onPress}
      >
        <Text className="text-sm font-bold tabular-nums text-foreground">{displayValue}</Text>
      </Pressable>
    );
  }

  const dayGrid = !picker && (
    <>
      <View
        className="flex-row"
        onLayout={({ nativeEvent: { layout } }) => {
          if (layout.width > 0) {
            setDayMarkerSize(Math.min(MAX_DAY_MARKER_SIZE, Math.floor((layout.width / 7) * 0.85)));
          }
        }}
      >
        {Array.from({ length: 7 }, (_, index) => {
          const weekday = new Date(first);
          weekday.setUTCDate(index - offset + 1);
          return (
            <Text key={index} className="flex-1 py-1 text-center text-xs font-medium text-muted">
              {weekFormat.format(weekday)}
            </Text>
          );
        })}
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
                  if (!confirmation) handleOpenChange(false);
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
    </>
  );

  return (
    <ArthanaDialog
      isOpen={isOpen}
      onOpenChange={handleOpenChange}
      presentation="modal"
      title={pickerTitle ?? title ?? t("calendar.choose_date")}
      cancelLabel={t("calendar.cancel")}
      cancelVariant={cancelVariant}
      cancelSize="sm"
      confirmLabel={picker ? undefined : confirmation?.label}
      confirmSize="sm"
      onConfirm={confirmation?.onConfirm}
      isConfirmDisabled={confirmation?.isDisabled}
    >
      {!picker && header}
      <View className="rounded-2xl bg-surface-secondary p-2">
        <View className="flex-row items-center justify-between">
          {navigationButton(-1)}
          <View className="min-w-0 flex-1 flex-row flex-wrap items-center justify-center gap-x-1">
            {picker ? (
              pickerButton(
                t("calendar.choose_date"),
                picker.kind === "year"
                  ? `${firstVisibleYear}–${lastVisibleYear}`
                  : String(monthPickerYear),
                () => setPicker(null),
                true
              )
            ) : (
              <>
                {pickerButton(
                  t("calendar.choose_month"),
                  first.toLocaleDateString(language, { month: "long", timeZone: "UTC" }),
                  () => setPicker({ kind: "month", year })
                )}
                {pickerButton(t("calendar.choose_year"), String(year), () =>
                  setPicker({ kind: "year", page: visibleYearPage })
                )}
              </>
            )}
          </View>
          {navigationButton(1)}
        </View>
        {picker ? (
          <View
            role="radiogroup"
            accessibilityLabel={pickerTitle}
            className="flex-row flex-wrap pb-1"
          >
            {choices.map((option) => (
              <View key={option.month} className="w-1/3 p-1">
                <Pressable
                  accessibilityRole="radio"
                  accessibilityLabel={option.accessibilityLabel}
                  accessibilityState={{ checked: option.selected, disabled: option.disabled }}
                  disabled={option.disabled}
                  onPress={() => selectMonth(option.month)}
                  className={`min-h-11 items-center justify-center rounded-xl active:opacity-75 disabled:opacity-40 ${option.selected ? "bg-accent" : "bg-overlay"}`}
                >
                  <Text
                    className={`text-sm font-semibold tabular-nums ${option.selected ? "text-accent-foreground" : "text-foreground"}`}
                  >
                    {option.label}
                  </Text>
                </Pressable>
              </View>
            ))}
          </View>
        ) : (
          dayGrid
        )}
      </View>
    </ArthanaDialog>
  );
}
