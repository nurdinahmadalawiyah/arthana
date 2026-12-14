import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { formatRupiahDisplay } from "@/core/utils/currency";
import { ArthanaChip, ArthanaIconBox } from "@/shared/components/ui";
import { GOAL_CONTRIBUTION_PERIODS, type GoalContributionPeriod } from "../../domain/goal";

export function GoalPlanCallout({
  amount,
  period = "monthly",
  onPeriodChange,
}: {
  amount: number;
  period?: GoalContributionPeriod;
  onPeriodChange?: (period: GoalContributionPeriod) => void;
}) {
  const { t } = useTranslation();
  const formattedAmount = formatRupiahDisplay(amount, t("dashboard.currency_prefix"));

  return (
    <View className="flex-row items-start gap-3 rounded-2xl border border-border bg-surface p-3.5">
      <ArthanaIconBox name="calendar" tone="accent" size={18} boxSize={36} />
      <View className="min-w-0 flex-1 gap-2.5">
        <View className="gap-0.5">
          <Text className="text-xs font-medium text-muted">{t("goals.plan.title")}</Text>
          <Text
            accessibilityLiveRegion="polite"
            className="text-lg font-extrabold tabular-nums text-foreground"
          >
            {t(`goals.plan.${period}_amount`, { amount: formattedAmount })}
          </Text>
          <Text className="text-xs leading-4 text-muted">
            {t(`goals.plan.${period}_description`)}
          </Text>
        </View>
        {onPeriodChange && (
          <View
            role="radiogroup"
            accessibilityLabel={t("goals.plan.frequency")}
            className="flex-row flex-wrap gap-2"
          >
            {GOAL_CONTRIBUTION_PERIODS.map((choice) => {
              const selected = period === choice;
              return (
                <ArthanaChip
                  key={choice}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: selected }}
                  variant={selected ? "primary" : "secondary"}
                  color={selected ? "accent" : "default"}
                  className="min-h-8 rounded-full"
                  onPress={() => onPeriodChange(choice)}
                >
                  {t(`goals.plan.periods.${choice}`)}
                </ArthanaChip>
              );
            })}
          </View>
        )}
      </View>
    </View>
  );
}
