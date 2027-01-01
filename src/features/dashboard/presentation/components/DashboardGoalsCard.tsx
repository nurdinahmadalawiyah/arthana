import { arthanaTypography } from "@/shared/components/ui/ArthanaTypography";
import { GoalProgressCard } from "@/features/goals/presentation/components/goal-progress-card";
import { useSheetSession } from "@/shared/hooks/useSheetSession";
import { useRouter } from "expo-router";
import { Fragment } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { getGoalDate, getSavedAmount } from "@/features/goals/domain/goal";
import { GoalFormSheet } from "@/features/goals/presentation/components/goal-form-sheet";
import { useFinanceStore } from "@/features/finance/presentation";
import { currentBudgetMonth } from "@/core/utils/date";
import {
  ArthanaButton,
  ArthanaCard,
  ArthanaGroupedCard,
  ArthanaLinkButton,
  ArthanaSectionHeader,
} from "@/shared/components/ui";
import { useProfilePersona } from "@/shared/hooks/useProfilePersona";
import { useResponsive } from "@/shared/hooks/useResponsive";

export function DashboardGoalsCard({ className }: { className?: string }) {
  const router = useRouter();
  const { t } = useTranslation();
  const { isTabletLayout } = useResponsive();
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
  const activeGoals = goals.filter(
    (goal) => !goal.archivedOn && getSavedAmount(goal) < goal.targetAmount
  );
  const featured = activeGoals[0];
  const today = getGoalDate();
  const title = t("goals.dashboard.title");
  const seeAll = t("goals.dashboard.see_all");
  const openGoals = () => router.navigate("/(tabs)/goals");
  const openGoal = (id: string) => router.push({ pathname: "/goal/[id]", params: { id } });
  const emptyState = (
    <View className="gap-2 tablet:p-4">
      <Text className="text-sm text-muted">
        {t(firstSinkingFundTarget ? "goals.dashboard.first_target" : "goals.empty.active")}
      </Text>
      <ArthanaButton className="w-auto self-start" size="sm" onPress={() => openForm({})}>
        {t(firstSinkingFundTarget ? "budget.target_setup.create" : "goals.form.save")}
      </ArthanaButton>
    </View>
  );

  return (
    <View className={`${className ?? "mx-auto mt-4 w-full max-w-2xl px-5"} tablet:gap-3`}>
      {isTabletLayout ? (
        <>
          <ArthanaSectionHeader
            title={title}
            actionLabel={seeAll}
            onPressAction={openGoals}
            className="min-h-9"
          />
          <ArthanaGroupedCard>
            {activeGoals.length === 0 && emptyState}
            {activeGoals.map((goal, index) => (
              <Fragment key={goal.id}>
                {index > 0 && <ArthanaGroupedCard.Divider />}
                <GoalProgressCard
                  goal={goal}
                  today={today}
                  variant="grouped"
                  onPress={() => openGoal(goal.id)}
                />
              </Fragment>
            ))}
          </ArthanaGroupedCard>
        </>
      ) : (
        <ArthanaCard className="w-full p-4">
          <ArthanaCard.Body className="gap-3">
            <View className="flex-row flex-wrap items-center justify-between gap-x-2">
              <Text accessibilityRole="header" className={arthanaTypography.cardTitle}>
                {title}
              </Text>
              <ArthanaLinkButton onPress={openGoals}>{seeAll}</ArthanaLinkButton>
            </View>
            {featured ? (
              <GoalProgressCard
                goal={featured}
                today={today}
                variant="compact"
                onPress={() => openGoal(featured.id)}
              />
            ) : (
              emptyState
            )}
          </ArthanaCard.Body>
        </ArthanaCard>
      )}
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
