import { Text, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { Card } from "heroui-native/card";
import { useThemeColor } from "heroui-native/hooks";
import { useTranslation } from "react-i18next";
import { formatRupiahDisplay } from "@/core/utils/currency";
import { ArthanaIcon } from "@/shared/components/icons";

export interface TransactionHeaderSummaryProps {
  totalIncome: number;
  totalExpense: number;
  impulsiveCount: number;
  onPressAdd: () => void;
  showTitle?: boolean;
  showSummaryCard?: boolean;
}

export function TransactionHeaderSummary({
  totalIncome,
  totalExpense,
  impulsiveCount,
  onPressAdd,
  showTitle = true,
  showSummaryCard = true,
}: TransactionHeaderSummaryProps) {
  const { t } = useTranslation();
  const [accentColor, warningColor] = useThemeColor(["accent", "warning"]);
  const currencyPrefix = t("transactions.currency_prefix");

  return (
    <Animated.View
      entering={FadeInDown.duration(280)}
      className={`mx-auto w-full max-w-2xl gap-4 px-5 ${showTitle ? "pt-3" : "pt-2"} ${
        showSummaryCard ? "" : "pb-3"
      }`}
    >
      {showTitle ? (
        <View className="flex-row items-center justify-between gap-3">
          <View className="flex-1">
            <Text className="text-[26px] font-extrabold tracking-tight text-foreground">
              {t("transactions.title")}
            </Text>
            <Text className="mt-0.5 text-[13px] text-muted">
              {t("transactions.subtitle")}
            </Text>
          </View>
        </View>
      ) : null}

      {showSummaryCard ? (
        <Card
        variant="default"
        className="w-full overflow-hidden rounded-3xl border border-border bg-surface p-0"
      >
        <Card.Body className="gap-3 p-4">
          <View className="flex-row items-center justify-between gap-3">
            <View className="flex-1 gap-1">
              <View className="flex-row items-center gap-1.5">
                <ArthanaIcon name="incomeArrow" size={15} color={accentColor} />
                <Text className="text-[12px] font-medium text-muted">
                  {t("transactions.summary.income")}
                </Text>
              </View>
              <Text
                style={{ fontVariant: ["tabular-nums"] }}
                className="text-[16px] font-bold text-accent"
              >
                +{formatRupiahDisplay(totalIncome, currencyPrefix)}
              </Text>
            </View>
            <View className="h-9 w-px bg-border/60" />

            <View className="flex-1 gap-1 pl-2">
              <View className="flex-row items-center gap-1.5">
                <ArthanaIcon name="expenseArrow" size={15} color={warningColor} />
                <Text className="text-[12px] font-medium text-muted">
                  {t("transactions.summary.expense")}
                </Text>
              </View>
              <Text
                style={{ fontVariant: ["tabular-nums"] }}
                className="text-[16px] font-bold text-foreground"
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