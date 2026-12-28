import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { formatRupiahDisplay } from "@/core/utils/currency";
import { ArthanaIconBox, ArthanaChoiceChip } from "@/shared/components/ui";
import {
  GOAL_CONTRIBUTION_PERIODS,
  getGoalBudgetPlan,
  type GoalContributionPeriod,
} from "../../domain/goal";

export function GoalBudgetPlanCallout({
  remaining,
  monthlyBudget,
  requiredMonthlyAmount,
}: {
  remaining: number;
  monthlyBudget: number;
  requiredMonthlyAmount: number | null;
}) {
  const { t } = useTranslation();
  const plan = getGoalBudgetPlan(remaining, monthlyBudget);
  return (
    <View className="flex-row items-start gap-3 rounded-2xl border border-border bg-surface p-3.5">
      <ArthanaIconBox name="goalsOutline" tone="accent" size={18} boxSize={36} />
      <View className="min-w-0 flex-1 gap-1">
        <Text className="text-xs font-medium text-muted">{t("goals.plan.budget_title")}</Text>
        {plan ? (
          <>
            <Text className="text-lg font-extrabold tabular-nums text-foreground">
              {t("goals.plan.monthly_amount", {
                amount: formatRupiahDisplay(plan.monthlyAmount, t("dashboard.currency_prefix")),
              })}
            </Text>
            <Text className="text-xs leading-4 text-muted">
              {t("goals.plan.budget_estimate", { count: plan.months })}
            </Text>
          </>
        ) : (
          <Text className="text-sm text-muted">{t("goals.plan.budget_zero")}</Text>
        )}
        {requiredMonthlyAmount !== null && requiredMonthlyAmount > monthlyBudget && (
          <Text className="text-xs leading-4 text-muted">{t("goals.plan.budget_shortfall")}</Text>
        )}
      </View>
    </View>
  );
}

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
                <ArthanaChoiceChip
                  key={choice}
                  isSelected={selected}
                  className="min-h-8 rounded-full"
                  onPress={() => onPeriodChange(choice)}
                >
                  {t(`goals.plan.periods.${choice}`)}
                </ArthanaChoiceChip>
              );
            })}
          </View>
        )}
      </View>
    </View>
  );
}
