import { useState } from "react";
import { useRouter } from "expo-router";
import { Card } from "heroui-native/card";
import { useThemeColor } from "heroui-native/hooks";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { formatRupiahDisplay } from "@/core/utils/currency";
import { getGoalDate, getGoalProgress, getSavedAmount } from "@/features/goals/domain/goal";
import { GoalFormSheet } from "@/features/goals/presentation/components/goal-form-sheet";
import { useGoalPreviewStore } from "@/features/goals/presentation/store/goal-preview-store";
import {
  ArthanaButton,
  ArthanaIcon,
  ArthanaIconBox,
  ArthanaLinkButton,
} from "@/shared/components/ui";

export function DashboardGoalsCard({ className }: { className?: string }) {
  const router = useRouter();
  const { t } = useTranslation();
  const muted = useThemeColor("muted");
  const goals = useGoalPreviewStore((state) => state.goals);
  const createGoal = useGoalPreviewStore((state) => state.createGoal);
  const [form, setForm] = useState({ key: 0, open: false });
  const featured = goals.find((goal) => getSavedAmount(goal) < goal.targetAmount);
  const saved = featured ? getSavedAmount(featured) : 0;
  const progress = featured
    ? getGoalProgress(featured.targetAmount, saved, featured.deadline, getGoalDate())
    : undefined;
  const prefix = t("dashboard.currency_prefix");

  return (
    <View className={className ?? "mx-auto mt-4 w-full max-w-2xl px-5"}>
      <Card
        variant="default"
        className="w-full rounded-3xl border border-border bg-surface p-4 tablet:p-5"
      >
        <Card.Body className="gap-3">
          <View className="flex-row flex-wrap items-center justify-between gap-x-2">
            <Text accessibilityRole="header" className="shrink text-base font-bold text-foreground">
              {t("goals.dashboard.title")}
            </Text>
            <ArthanaLinkButton onPress={() => router.navigate("/(tabs)/goals")}>
              {t("goals.dashboard.see_all")}
            </ArthanaLinkButton>
          </View>
          {featured && progress ? (
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push({ pathname: "/goal/[id]", params: { id: featured.id } })}
              className="gap-2.5 rounded-2xl bg-surface-secondary p-3 active:opacity-80"
            >
              <View className="flex-row items-center gap-2.5">
                <ArthanaIconBox name={featured.icon} tone="accent" boxSize={36} size={18} />
                <View className="min-w-0 flex-1 gap-0.5">
                  <Text className="text-sm font-bold text-foreground">
                    {featured.name || t(`goals.samples.${featured.id}`)}
                  </Text>
                  <Text className="text-xs text-muted">
                    {t("goals.dashboard.progress_amount", {
                      saved: formatRupiahDisplay(saved, prefix),
                      target: formatRupiahDisplay(featured.targetAmount, prefix),
                    })}
                  </Text>
                </View>
                <ArthanaIcon name="chevronRight" size={16} color={muted} />
              </View>
              <View className="flex-row items-center gap-2">
                <View className="h-1.5 flex-1 overflow-hidden rounded-full bg-default">
                  <View
                    className="h-full rounded-full bg-accent"
                    style={{ width: `${progress.percent}%` }}
                  />
                </View>
                <Text className="text-xs font-bold tabular-nums text-foreground">
                  {progress.percent}%
                </Text>
              </View>
            </Pressable>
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
        </Card.Body>
      </Card>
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
