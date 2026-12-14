import { useRef, useState } from "react";
import {
  FlatList,
  Pressable,
  Text,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from "react-native";
import { useReducedMotion } from "react-native-reanimated";
import { useThemeColor } from "heroui-native/hooks";
import { useTranslation } from "react-i18next";
import { ArthanaIcon, formatCalendarDate } from "@/shared/components/ui";

export function ReportPeriodPicker({
  month,
  months,
  onChange,
}: {
  month: string;
  months: readonly string[];
  onChange: (month: string) => void;
}) {
  const { t, i18n } = useTranslation();
  const language = i18n.resolvedLanguage ?? "id";
  const foreground = useThemeColor("foreground");
  const pager = useRef<FlatList<string>>(null);
  const swiping = useRef(false);
  const [width, setWidth] = useState(0);
  const reducedMotion = useReducedMotion();
  const index = months.indexOf(month);

  function finishSwipe({ nativeEvent }: NativeSyntheticEvent<NativeScrollEvent>) {
    if (!swiping.current || width <= 0) return;
    const page = Math.round(nativeEvent.contentOffset.x / width);
    const next = months[page];
    if (next && next !== month) onChange(next);
  }

  function arrow(step: -1 | 1) {
    const next = months[index + step];
    const disabled = !next || width <= 0;
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t(step === -1 ? "calendar.previous_month" : "calendar.next_month")}
        accessibilityState={{ disabled }}
        disabled={disabled}
        onPress={() => {
          if (!next) return;
          swiping.current = false;
          pager.current?.scrollToIndex({ index: index + step, animated: !reducedMotion });
          onChange(next);
        }}
        className="h-11 w-11 items-center justify-center rounded-full active:bg-default disabled:opacity-30"
      >
        <ArthanaIcon
          name={step === -1 ? "chevronLeft" : "chevronRight"}
          size={20}
          color={foreground}
        />
      </Pressable>
    );
  }

  return (
    <View className="flex-row items-center rounded-2xl border border-border bg-surface px-1 py-1">
      {arrow(-1)}
      <View
        className="min-h-12 min-w-0 flex-1 justify-center"
        onLayout={({ nativeEvent }) => setWidth(nativeEvent.layout.width)}
      >
        {width > 0 && (
          <FlatList
            key={width + ":" + months.join(",")}
            ref={pager}
            horizontal
            pagingEnabled
            disableIntervalMomentum
            directionalLockEnabled
            nestedScrollEnabled
            showsHorizontalScrollIndicator={false}
            scrollEnabled={months.length > 1}
            data={months}
            keyExtractor={(item) => item}
            initialScrollIndex={index}
            getItemLayout={(_, i) => ({ length: width, offset: i * width, index: i })}
            onScrollBeginDrag={() => {
              swiping.current = true;
            }}
            onScrollEndDrag={(event) => {
              // A drag can end exactly on a page without starting momentum.
              const offset = event.nativeEvent.contentOffset.x;
              if (
                Math.abs(offset - Math.round(offset / width) * width) < 0.5 &&
                !event.nativeEvent.velocity?.x
              )
                finishSwipe(event);
            }}
            onMomentumScrollEnd={finishSwipe}
            renderItem={({ item }) => (
              <View
                style={{ width }}
                className="min-h-12 items-center justify-center gap-0.5 px-1"
                accessibilityElementsHidden={item !== month}
                importantForAccessibility={item === month ? "auto" : "no-hide-descendants"}
              >
                <Text className="text-xs text-muted">{t("financial_report.period")}</Text>
                <View className="flex-row items-center justify-center gap-2">
                  <ArthanaIcon name="calendar" size={16} color={foreground} />
                  <Text
                    accessibilityLiveRegion="polite"
                    className="shrink text-center text-base font-bold text-foreground"
                  >
                    {formatCalendarDate(item, language, true)}
                  </Text>
                </View>
              </View>
            )}
          />
        )}
      </View>
      {arrow(1)}
    </View>
  );
}
