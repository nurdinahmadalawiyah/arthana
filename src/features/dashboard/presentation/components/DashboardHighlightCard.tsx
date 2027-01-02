import { ArthanaPressableSurface } from "@/shared/components/ui/ArthanaPressableSurface";
import { arthanaTypography } from "@/shared/components/ui/ArthanaTypography";
import { ArthanaCard } from "@/shared/components/ui";
import React from "react";
import { Text, View, type ViewProps } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useThemeColor } from "heroui-native/hooks";
import { useTranslation } from "react-i18next";
import { ArthanaIcon } from "@/shared/components/icons";
import { formatRupiahDisplay, type DashboardHighlightBudget } from "../models/dashboard-model";
import { CircularProgressRing } from "./CircularProgressRing";

export interface DashboardHighlightCardProps {
  budget: DashboardHighlightBudget;
  onPress?: () => void;
  onLayout?: ViewProps["onLayout"];
  className?: string;
}

export function DashboardHighlightCard({
  budget,
  onPress,
  onLayout,
  className,
}: DashboardHighlightCardProps) {
  const { t } = useTranslation();
  const [accentColor, warningColor] = useThemeColor(["accent", "warning"]);
  const currencyPrefix = t("dashboard.currency_prefix");

  return (
    <Animated.View
      entering={FadeInDown.duration(300).delay(60)}
      onLayout={onLayout}
      className={className ?? "mx-auto -mt-14 w-full max-w-2xl px-5"}
    >
      <ArthanaPressableSurface
        onPress={onPress}
        accessibilityHint={t("financial_report.open")}
        className="active:opacity-95"
      >
        <ArthanaCard className="w-full p-4 shadow-md tablet:p-5">
          <ArthanaCard.Body className="gap-4">
            <View className="flex-row items-center justify-between gap-2">
              <View className="shrink-0 flex-row items-center gap-1.5 rounded-full bg-accent-soft px-2.5 py-1">
                <ArthanaIcon name="shieldOutline" size={14} color={accentColor} />
                <Text className="text-[11px] font-semibold text-accent">
                  {t("dashboard.highlight.daily_limit_pill", {
                    amount: formatRupiahDisplay(budget.dailyLimitAmount, currencyPrefix),
                  })}
                </Text>
              </View>

              <Text
                numberOfLines={1}
                adjustsFontSizeToFit
                style={{ fontVariant: ["tabular-nums"] }}
                className="flex-1 text-right text-[11px] font-medium text-muted"
              >
                {t("dashboard.highlight.weekly_limit_label", {
                  amount: formatRupiahDisplay(budget.weeklyLimitAmount, currencyPrefix),
                })}
              </Text>
            </View>

            <View className="flex-row items-center justify-between gap-4">
              <View className="flex-1 gap-1">
                <Text className="text-[15px] font-semibold text-foreground">
                  {t(budget.pocketNameKey)}
                </Text>
                <Text
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  style={{ fontVariant: ["tabular-nums"] }}
                  className={arthanaTypography.metricValue}
                >
                  {formatRupiahDisplay(budget.remainingAmount, currencyPrefix)}
                </Text>
                <View className="flex-row items-center gap-1">
                  <Text className="text-xs font-semibold text-accent">
                    {t("financial_report.open")}
                  </Text>
                  <ArthanaIcon name="chevronRight" size={14} color={accentColor} />
                </View>
              </View>

              <CircularProgressRing
                percent={budget.progressPercent}
                size={64}
                strokeWidth={6}
                accessibilityLabel={t("dashboard.highlight.progress_a11y", {
                  percent: budget.progressPercent,
                })}
              />
            </View>

            <View className="h-px w-full bg-border/60" />

            <View className="flex-row items-center justify-between gap-3">
              <View className="flex-1 flex-row items-center gap-1.5">
                <ArthanaIcon name="alertCircle" size={16} color={warningColor} />
                <Text numberOfLines={1} className="text-[13px] font-medium text-muted">
                  {t("dashboard.highlight.impulsive_this_week", {
                    count: budget.impulsiveCount,
                  })}
                </Text>
              </View>
              <Text
                style={{ fontVariant: ["tabular-nums"] }}
                className="text-[14px] font-bold text-warning"
              >
                {formatRupiahDisplay(budget.impulsiveThisWeekAmount, currencyPrefix)}
              </Text>
            </View>
          </ArthanaCard.Body>
        </ArthanaCard>
      </ArthanaPressableSurface>
    </Animated.View>
  );
}
