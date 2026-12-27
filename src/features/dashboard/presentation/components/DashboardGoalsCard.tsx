import { arthanaTypography } from "@/shared/components/ui/ArthanaTypography";
import { GoalProgressCard } from "@/features/goals/presentation/components/goal-progress-card";
import { useState } from "react";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { getGoalDate, getSavedAmount } from "@/features/goals/domain/goal";
import { GoalFormSheet } from "@/features/goals/presentation/components/goal-form-sheet";
import { useFinanceStore } from "@/features/finance/presentation/store/finance-store";
import { ArthanaButton, ArthanaCard, ArthanaLinkButton } from "@/shared/components/ui";

export function DashboardGoalsCard({ className }: { className?: string }) {
  const router = useRouter();
  const { t } = useTranslation();
  const goals = useFinanceStore((state) => state.goals);
  const createGoal = useFinanceStore((state) => state.createGoal);
  const [form, setForm] = useState({ key: 0, open: false });
  const featured = goals.find((goal) => getSavedAmount(goal) < goal.targetAmount);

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
              <Text className="text-sm text-muted">{t("goals.empty.active")}</Text>
              <ArthanaButton
                className="w-auto self-start"
                size="sm"
                onPress={() => setForm(({ key }) => ({ key: key + 1, open: true }))}
              >
                {t("goals.form.save")}
              </ArthanaButton>
            </View>
          )}
        </ArthanaCard.Body>
      </ArthanaCard>
      {form.key > 0 && (
        <GoalFormSheet
          key={form.key}
          isOpen={form.open}
          onOpenChange={(open) => setForm((current) => ({ ...current, open }))}
          onSave={createGoal}
        />
      )}
    </View>
  );
}
