import type { ReactNode } from "react";
import { Text, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { Card } from "heroui-native/card";
import { useThemeColor } from "heroui-native/hooks";
import { useTranslation } from "react-i18next";
import { formatRupiahDisplay } from "@/core/utils/currency";
import { ArthanaIcon } from "@/shared/components/icons";
import { useResponsive } from "@/shared/hooks/useResponsive";

export interface TransactionHeaderSummaryProps {
  totalIncome: number;
  totalExpense: number;
  impulsiveCount: number;
  showTitle?: boolean;
  showSummaryCard?: boolean;
  className?: string;
  headerAction?: ReactNode;
}

export function TransactionHeaderSummary({
  totalIncome,
  totalExpense,
  impulsiveCount,
  showTitle = true,
  showSummaryCard = true,
  className,
  headerAction,
}: TransactionHeaderSummaryProps) {
  const { t } = useTranslation();
  const { isTabletLayout, width } = useResponsive();
  const isCompactTablet = isTabletLayout && width < 900;
  const [accentColor, warningColor] = useThemeColor(["accent", "warning"]);
  const currencyPrefix = t("transactions.currency_prefix");
  const summaryIconSize = isTabletLayout ? 18 : 15;
  const summaryItemClassName = isTabletLayout
    ? "min-h-10 flex-row items-center gap-2"
    : "flex-1 gap-1";
  const summaryLabelClassName = `flex-row items-center gap-1.5 ${
    isTabletLayout ? "max-w-[60%] shrink-0" : ""
  }`;
  const summaryLabelTextClassName = isTabletLayout
    ? `shrink font-semibold text-foreground ${isCompactTablet ? "text-[13px]" : "text-sm"}`
    : "shrink text-[12px] font-medium text-muted";
  const summaryAmountClassName = `font-bold ${
    isTabletLayout && !isCompactTablet ? "text-lg" : "text-base"
  } ${isTabletLayout ? "min-w-0 flex-1 text-right" : ""}`;

  return (
    <Animated.View
      entering={FadeInDown.duration(280)}
      className={
        className ??
        `mx-auto w-full max-w-2xl gap-4 px-5 tablet:max-w-5xl tablet:px-8 ${
          showTitle ? "pt-3" : "pt-2"
        } ${showSummaryCard ? "" : "pb-3"}`
      }
    >
      {showTitle ? (
        <View className="flex-row items-center justify-between gap-3">
          <View className="flex-1">
            <Text className="text-[26px] font-extrabold tracking-tight text-foreground">
              {t("transactions.title")}
            </Text>
            <Text className="mt-0.5 text-[13px] text-muted">{t("transactions.subtitle")}</Text>
          </View>
          {headerAction}
        </View>
      ) : null}

      {showSummaryCard ? (
        <Card
          variant="default"
          className="w-full overflow-hidden rounded-3xl border border-border bg-surface p-0"
        >
          <Card.Body className={isCompactTablet ? "gap-3 px-3 py-4" : "gap-3 p-4"}>
            <View
              className={
                isTabletLayout
                  ? "flex-col items-stretch gap-1"
                  : "flex-row items-center justify-between gap-3"
              }
            >
              <View className={summaryItemClassName}>
                <View className={summaryLabelClassName}>
                  <ArthanaIcon name="incomeArrow" size={summaryIconSize} color={accentColor} />
                  <Text className={summaryLabelTextClassName}>
                    {t("transactions.summary.income")}
                  </Text>
                </View>
                <Text
                  numberOfLines={isTabletLayout ? 1 : undefined}
                  adjustsFontSizeToFit={isTabletLayout}
                  style={{ fontVariant: ["tabular-nums"] }}
                  className={`${summaryAmountClassName} text-accent`}
                >
                  +{formatRupiahDisplay(totalIncome, currencyPrefix)}
                </Text>
              </View>
              <View
                className={isTabletLayout ? "h-px w-full bg-border/60" : "h-9 w-px bg-border/60"}
              />

              <View className={`${summaryItemClassName} ${isTabletLayout ? "" : "pl-2"}`}>
                <View className={summaryLabelClassName}>
                  <ArthanaIcon name="expenseArrow" size={summaryIconSize} color={warningColor} />
                  <Text className={summaryLabelTextClassName}>
                    {t("transactions.summary.expense")}
                  </Text>
                </View>
                <Text
                  numberOfLines={isTabletLayout ? 1 : undefined}
                  adjustsFontSizeToFit={isTabletLayout}
                  style={{ fontVariant: ["tabular-nums"] }}
                  className={`${summaryAmountClassName} text-foreground`}
                >
                  -{formatRupiahDisplay(totalExpense, currencyPrefix)}
                </Text>
              </View>
            </View>

            {impulsiveCount > 0 && (
              <View className="flex-row items-center gap-2 rounded-2xl border border-border bg-default-soft-hover px-3.5 py-2.5">
                <ArthanaIcon name="alertCircle" size={16} color={warningColor} />
                <Text className="flex-1 text-[12px] font-semibold text-foreground">
                  {t("transactions.summary.impulsive_alert", { count: impulsiveCount })}
                </Text>
              </View>
            )}
          </Card.Body>
        </Card>
      ) : null}
    </Animated.View>
  );
}
