import { arthanaTypography } from "@/shared/components/ui/ArthanaTypography";
import { GoalProgressCard } from "@/features/goals/presentation/components/goal-progress-card";
import { useSheetSession } from "@/shared/hooks/useSheetSession";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { getGoalDate, getSavedAmount } from "@/features/goals/domain/goal";
import { GoalFormSheet } from "@/features/goals/presentation/components/goal-form-sheet";
import { useFinanceStore } from "@/features/finance/presentation";
import { currentBudgetMonth } from "@/core/utils/date";
import { ArthanaButton, ArthanaCard, ArthanaLinkButton } from "@/shared/components/ui";
import { useProfilePersona } from "@/shared/hooks/useProfilePersona";

export function DashboardGoalsCard({ className }: { className?: string }) {
  const router = useRouter();
  const { t } = useTranslation();
  const persona = useProfilePersona();
  const goals = useFinanceStore((state) => state.goals);
  const monthlyBudget = useFinanceStore((state) => {
    const period = state.budgetPeriods[currentBudgetMonth()];
    return period?.method === "sinking_fund" ? period.allocations["saving-investing"] : undefined;
  });
  const firstSinkingFundTarget =
    persona === "sinking_fund" && monthlyBudget !== undefined && goals.length === 0;
  const createGoal = useFinanceStore((state) => state.createGoal);
  const { session: form, open: openForm, onOpenChange } = useSheetSession<Record<never, never>>();
  const featured = goals.find(
    (goal) => !goal.archivedOn && getSavedAmount(goal) < goal.targetAmount
  );

  return (
    <View className={className ?? "mx-auto mt-4 w-full max-w-2xl px-5"}>
      <ArthanaCard className="w-full p-4 tablet:p-5">
        <ArthanaCard.Body className="gap-3">
          <View className="flex-row flex-wrap items-center justify-between gap-x-2">
            <Text accessibilityRole="header" className={arthanaTypography.cardTitle}>
              {t("goals.dashboard.title")}
            </Text>
            <ArthanaLinkButton onPress={() => router.navigate("/(tabs)/goals")}>
              {t("goals.dashboard.see_all")}
            </ArthanaLinkButton>
          </View>
          {featured ? (
            <GoalProgressCard
              goal={featured}
              today={getGoalDate()}
              variant="compact"
              onPress={() => router.push({ pathname: "/goal/[id]", params: { id: featured.id } })}
            />
          ) : (
            <View className="gap-2">
              <Text className="text-sm text-muted">
                {t(firstSinkingFundTarget ? "goals.dashboard.first_target" : "goals.empty.active")}
              </Text>
              <ArthanaButton className="w-auto self-start" size="sm" onPress={() => openForm({})}>
                {t(firstSinkingFundTarget ? "budget.target_setup.create" : "goals.form.save")}
              </ArthanaButton>
            </View>
          )}
        </ArthanaCard.Body>
      </ArthanaCard>
      {form && (
        <GoalFormSheet
          key={form.key}
          isOpen={form.isOpen}
          onOpenChange={onOpenChange}
          onSave={createGoal}
          monthlyBudget={firstSinkingFundTarget ? monthlyBudget : undefined}
        />
      )}
    </View>
  );
}
