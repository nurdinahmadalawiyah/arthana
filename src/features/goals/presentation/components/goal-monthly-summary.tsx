import { Fragment } from "react";
import { useRouter } from "expo-router";
import { useThemeColor } from "heroui-native/hooks";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { formatRupiahDisplay } from "@/core/utils/currency";
import {
  ArthanaGroupedCard,
  ArthanaIcon,
  ArthanaIconBox,
  ArthanaSectionHeader,
} from "@/shared/components/ui";
import { getGoalContributionTotal, getSavedAmount } from "../../domain/goal";
import { useFinanceStore } from "@/features/finance/presentation/store/finance-store";

export function GoalMonthlySummary({
  month,
  includeActive = false,
  totalAtBottom = false,
}: {
  month: string;
  includeActive?: boolean;
  totalAtBottom?: boolean;
}) {
  const router = useRouter();
  const { t } = useTranslation();
  const muted = useThemeColor("muted");
  const goals = useFinanceStore((state) => state.goals);
  const rows = goals
    .map((goal) => ({ goal, amount: getGoalContributionTotal(goal, month) }))
    .filter(
      ({ goal, amount }) =>
        amount > 0 || (includeActive && getSavedAmount(goal) < goal.targetAmount)
    );
  const total = rows.reduce((sum, row) => sum + row.amount, 0);
  const prefix = t("dashboard.currency_prefix");
  const totalRow = (
    <View className="flex-row flex-wrap items-baseline justify-between gap-x-3 px-4 py-3">
      <Text className="text-sm font-medium text-muted">{t("goals.monthly.total")}</Text>
      <Text className="text-base font-bold tabular-nums text-foreground">
        {formatRupiahDisplay(total, prefix)}
      </Text>
    </View>
  );

  return (
    <View className="gap-3">
      <ArthanaSectionHeader title={t("goals.dashboard.title")} />
      <ArthanaGroupedCard>
        {!totalAtBottom && totalRow}
        {rows.length === 0 && (
          <Text className={`px-4 pb-4 text-sm text-muted ${totalAtBottom ? "pt-4" : ""}`}>
            {t("goals.monthly.empty")}
          </Text>
        )}
        {rows.map(({ goal, amount }, index) => (
          <Fragment key={goal.id}>
            {(!totalAtBottom || index > 0) && <ArthanaGroupedCard.Divider />}
            <ArthanaGroupedCard.Row
              className="gap-2.5 py-3"
              onPress={() => router.push({ pathname: "/goal/[id]", params: { id: goal.id } })}
            >
              <ArthanaIconBox name={goal.icon} tone="accent" boxSize={32} size={16} />
              <View className="min-w-0 flex-1 flex-row flex-wrap items-baseline justify-between gap-x-2">
                <Text className="shrink text-sm font-semibold text-foreground">
                  {goal.name || t(`goals.samples.${goal.id}`)}
                </Text>
                <Text className="text-sm font-semibold tabular-nums text-foreground">
                  {formatRupiahDisplay(amount, prefix)}
                </Text>
              </View>
              <ArthanaIcon name="chevronRight" size={15} color={muted} />
            </ArthanaGroupedCard.Row>
          </Fragment>
        ))}
        {totalAtBottom && (
          <>
            <ArthanaGroupedCard.Divider />
            {totalRow}
          </>
        )}
      </ArthanaGroupedCard>
    </View>
  );
}
