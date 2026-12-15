import { Card } from "heroui-native/card";
import { useThemeColor } from "heroui-native/hooks";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { formatRupiahDisplay } from "@/core/utils/currency";
import { ArthanaIcon, ArthanaIconBox, formatCalendarDate } from "@/shared/components/ui";
import { getGoalProgress, getSavedAmount, type Goal } from "../../domain/goal";

interface GoalProgressCardProps {
  goal: Goal;
  today: string;
  onPress?: () => void;
}

export function GoalProgressCard({ goal, today, onPress }: GoalProgressCardProps) {
  const { t, i18n } = useTranslation();
  const [accent, muted, warning] = useThemeColor(["accent", "muted", "warning"]);
  const name = goal.name || t(`goals.samples.${goal.id}`);
  const savedAmount = getSavedAmount(goal);
  const { percent, isComplete, overdue } = getGoalProgress(
    goal.targetAmount,
    savedAmount,
    goal.deadline,
    today
  );
  const prefix = t("dashboard.currency_prefix");
  const savedLabel = formatRupiahDisplay(savedAmount, prefix);
  const targetLabel = formatRupiahDisplay(goal.targetAmount, prefix);
  const deadline = goal.deadline
    ? formatCalendarDate(goal.deadline, i18n.resolvedLanguage ?? "id")
    : t("goals.no_deadline");
  const status = isComplete ? t("goals.completed") : overdue ? t("goals.overdue") : deadline;

  const card = (
    <Card variant="default" className="rounded-3xl border border-border bg-surface p-4">
      <Card.Body className="gap-3.5">
        <View className="flex-row items-center gap-3">
          <ArthanaIconBox name={goal.icon} tone="accent" size={21} />
          <View className="min-w-0 flex-1 gap-0.5">
            <Text
              accessibilityRole={onPress ? undefined : "header"}
              className="text-base font-bold text-foreground"
            >
              {name}
            </Text>
            <View className="flex-row items-center gap-1.5">
              <ArthanaIcon
                name={isComplete ? "checkCircle" : overdue ? "alertCircle" : "calendar"}
                size={13}
                color={isComplete ? accent : overdue ? warning : muted}
              />
              <Text className="shrink text-xs font-medium text-muted">{status}</Text>
            </View>
          </View>
          {onPress && <ArthanaIcon name="chevronRight" size={17} color={muted} />}
        </View>

        <View className="gap-2">
          <View className="flex-row flex-wrap items-baseline justify-between gap-x-3">
            <Text className="shrink text-xl font-extrabold tabular-nums tracking-tight text-foreground">
              {savedLabel}
            </Text>
            <Text className="text-sm font-bold tabular-nums text-foreground">{percent}%</Text>
          </View>
          <View
            accessible
            accessibilityRole="progressbar"
            accessibilityLabel={name}
            accessibilityValue={{ min: 0, max: 100, now: percent }}
            className="h-2 overflow-hidden rounded-full bg-default"
          >
            <View className="h-full rounded-full bg-accent" style={{ width: `${percent}%` }} />
          </View>
          <Text className="text-xs leading-4 text-muted">
            {t("goals.of_target", { amount: targetLabel })}
          </Text>
        </View>
      </Card.Body>
    </Card>
  );

  if (!onPress) return card;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t("goals.open_goal", {
        name,
        saved: savedLabel,
        target: targetLabel,
        percent,
        status,
      })}
      onPress={onPress}
      className="rounded-3xl active:opacity-80"
    >
      {card}
    </Pressable>
  );
}
