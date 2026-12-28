import { useMemo, useState } from "react";
import { Text, View } from "react-native";
import { useThemeColor } from "heroui-native/hooks";
import { useTranslation } from "react-i18next";
import Svg, { Circle, G, Line, Polyline, Text as SvgText } from "react-native-svg";
import { formatRupiahDisplay } from "@/core/utils/currency";
import type { RecordedTransaction } from "@/features/transactions/domain/transactionConfig";
import {
  ArthanaGroupedCard,
  ArthanaIcon,
  ArthanaPressableSurface,
  arthanaTypography,
} from "@/shared/components/ui";
import { formatCalendarDate } from "@/core/utils/date";
import { getDailyCashflow } from "../../domain/daily-cashflow";

const TOP = 9;
const BASELINE = 117;
const HEIGHT = 143;

function getAxisStep(peak: number) {
  const half = Math.max(1, peak / 2);
  const magnitude = 10 ** Math.floor(Math.log10(half));
  const multiple = [1, 2, 5, 10].find((value) => value * magnitude >= half) ?? 10;
  return multiple * magnitude;
}

export function ReportCashflowChart({
  transactions,
  month,
  today,
}: {
  transactions: readonly RecordedTransaction[];
  month: string;
  today: string;
}) {
  const { t, i18n } = useTranslation();
  const language = i18n.resolvedLanguage ?? "id";
  const [incomeColor, expenseColor, muted, border, surface] = useThemeColor([
    "success",
    "warning",
    "muted",
    "border",
    "surface",
  ]);
  const [width, setWidth] = useState(0);
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  const { days, lastTransactionDay } = useMemo(
    () => getDailyCashflow(transactions, month, today),
    [transactions, month, today]
  );
  const formatter = useMemo(
    () => new Intl.NumberFormat(language, { notation: "compact", maximumFractionDigits: 1 }),
    [language]
  );
  const activeDay = Math.min(selectedDay ?? lastTransactionDay, days.length);
  const selected = days[activeDay - 1];
  const peak = Math.max(0, ...days.map((p) => Math.max(p.income, p.expense)));
  const step = getAxisStep(peak);
  const ticks = [0, step, 2 * step].map((value) => ({
    value,
    label: `${t("dashboard.currency_prefix")} ${formatter.format(value)}`,
  }));
  const left = Math.max(...ticks.map((tick) => tick.label.length)) * 7 + 8;
  const plotWidth = Math.max(1, width - left - 7);
  const intervals = Math.max(1, days.length - 1);
  const x = (day: number) =>
    left + (days.length === 1 ? plotWidth / 2 : ((day - 1) * plotWidth) / intervals);
  const y = (value: number) => BASELINE - (value / (2 * step)) * (BASELINE - TOP);
  const dayTicks = [
    ...new Set([
      1,
      Math.round(1 + (days.length - 1) / 3),
      Math.round(1 + (2 * (days.length - 1)) / 3),
      days.length,
    ]),
  ];
  const series = [
    { key: "income", label: t("transactions.summary.income"), color: incomeColor, dash: undefined },
    { key: "expense", label: t("transactions.summary.expense"), color: expenseColor, dash: "5 4" },
  ] as const;
  const title = t("financial_report.daily_cashflow");
  const foreground = useThemeColor("foreground");
  const dateLabel = selected
    ? formatCalendarDate(`${month}-${String(activeDay).padStart(2, "0")}`, language)
    : "";

  return (
    <ArthanaGroupedCard>
      <View className="gap-3 p-4">
        <View className="flex-row items-center gap-2">
          <ArthanaIcon name="trendingUp" size={18} color={foreground} />
          <Text accessibilityRole="header" className={arthanaTypography.cardTitle}>
            {title}
          </Text>
        </View>
        {selected && lastTransactionDay > 0 ? (
          <>
            <ArthanaPressableSurface
              pressable
              accessible
              accessibilityRole="adjustable"
              accessibilityLabel={title}
              accessibilityHint={t("financial_report.chart_hint")}
              accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
              accessibilityValue={{
                min: 1,
                max: days.length,
                now: activeDay,
                text: [
                  dateLabel,
                  ...series.map((s) => `${s.label} ${formatRupiahDisplay(selected[s.key])}`),
                ].join(", "),
              }}
              onAccessibilityAction={({ nativeEvent }) => {
                if (nativeEvent.actionName === "increment")
                  setSelectedDay(Math.min(days.length, activeDay + 1));
                if (nativeEvent.actionName === "decrement")
                  setSelectedDay(Math.max(1, activeDay - 1));
              }}
              onLayout={({ nativeEvent }) => setWidth(nativeEvent.layout.width)}
              onPress={({ nativeEvent }) =>
                setSelectedDay(
                  Math.max(
                    1,
                    Math.min(
                      days.length,
                      1 + Math.round(((nativeEvent.locationX - left) * intervals) / plotWidth)
                    )
                  )
                )
              }
              style={{ height: HEIGHT }}
            >
              {width > 0 && (
                <Svg pointerEvents="none" accessible={false} width={width} height={HEIGHT}>
                  {ticks.map(({ value, label }) => (
                    <G key={value}>
                      <Line
                        x1={left}
                        x2={left + plotWidth}
                        y1={y(value)}
                        y2={y(value)}
                        stroke={border}
                      />
                      <SvgText
                        x={left - 7}
                        y={y(value) + 4}
                        fontSize={11}
                        fill={muted}
                        textAnchor="end"
                      >
                        {label}
                      </SvgText>
                    </G>
                  ))}
                  {dayTicks.map((day) => (
                    <SvgText
                      key={day}
                      x={x(day)}
                      y={HEIGHT - 4}
                      fontSize={11}
                      fill={muted}
                      textAnchor="middle"
                    >
                      {day}
                    </SvgText>
                  ))}
                  <Line
                    x1={x(activeDay)}
                    x2={x(activeDay)}
                    y1={TOP}
                    y2={BASELINE}
                    stroke={muted}
                    strokeDasharray="2 4"
                  />
                  {series.map((s) => (
                    <Polyline
                      key={s.key}
                      points={days.map((p) => `${x(p.day)},${y(p[s.key])}`).join(" ")}
                      fill="none"
                      stroke={s.color}
                      strokeWidth={2.5}
                      strokeDasharray={s.dash}
                      strokeLinejoin="round"
                    />
                  ))}
                  {series.map((s) => (
                    <Circle
                      key={s.key}
                      cx={x(activeDay)}
                      cy={y(selected[s.key])}
                      r={s.key === "income" ? 4.5 : 3}
                      fill={surface}
                      stroke={s.color}
                      strokeWidth={2}
                    />
                  ))}
                </Svg>
              )}
            </ArthanaPressableSurface>
            <View className="gap-2 border-t border-border pt-3">
              <Text className="text-xs font-semibold text-muted">{dateLabel}</Text>
              <View className="flex-row flex-wrap gap-x-5 gap-y-2">
                {series.map((s) => (
                  <View key={s.key} className="min-w-24 flex-1 gap-1">
                    <View className="flex-row items-center gap-1.5">
                      <Svg width={19} height={8} accessible={false}>
                        <Line
                          x1={0}
                          x2={19}
                          y1={4}
                          y2={4}
                          stroke={s.color}
                          strokeWidth={2.5}
                          strokeDasharray={s.dash}
                        />
                      </Svg>
                      <Text className="shrink text-xs text-muted">{s.label}</Text>
                    </View>
                    <Text className="text-sm font-bold text-foreground tabular-nums">
                      {formatRupiahDisplay(selected[s.key])}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          </>
        ) : (
          <Text className="py-4 text-sm text-muted">{t("financial_report.no_cashflow")}</Text>
        )}
      </View>
    </ArthanaGroupedCard>
  );
}
