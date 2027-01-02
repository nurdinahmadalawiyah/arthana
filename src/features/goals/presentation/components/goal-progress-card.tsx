import { formatCalendarDate } from "@/core/utils/date";
import { ArthanaPressableSurface } from "@/shared/components/ui/ArthanaPressableSurface";
import { useThemeColor } from "heroui-native/hooks";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { formatRupiahDisplay } from "@/core/utils/currency";
import {
  ArthanaProgressTrack,
  ArthanaCard,
  ArthanaGroupedCard,
  ArthanaIcon,
  ArthanaIconBox,
} from "@/shared/components/ui";
import { getGoalProgress, getSavedAmount, type Goal } from "../../domain/goal";

interface GoalProgressCardProps {
  goal: Goal;
  today: string;
  variant?: "full" | "compact" | "grouped";
  onPress?: () => void;
}

export function GoalProgressCard({
  goal,
  today,
  onPress,
  variant = "full",
}: GoalProgressCardProps) {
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

  if (variant === "grouped") {
    return (
      <ArthanaGroupedCard.Row onPress={onPress}>
        <ArthanaIconBox name={goal.icon} tone="neutral" />
        <View className="min-w-0 flex-1 gap-2">
          <View className="flex-row flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
            <Text className="shrink text-[15px] font-semibold text-foreground" numberOfLines={1}>
              {name}
            </Text>
            <Text className="shrink text-[15px] font-bold tabular-nums text-foreground">
              {t("goals.dashboard.progress_amount", { saved: savedLabel, target: targetLabel })}
            </Text>
          </View>
          <View className="flex-row items-center gap-2.5">
            <ArthanaProgressTrack value={percent} className="flex-1" />
            <Text className="text-[12px] font-medium text-muted">{percent}%</Text>
          </View>
        </View>
      </ArthanaGroupedCard.Row>
    );
  }

  if (variant === "compact") {
    return (
      <ArthanaPressableSurface
        onPress={onPress}
        className="gap-2.5 rounded-2xl bg-surface-secondary p-3 active:opacity-80"
      >
        <View className="flex-row items-center gap-2.5">
          <ArthanaIconBox name={goal.icon} tone="accent" boxSize={36} size={18} />
          <View className="min-w-0 flex-1 gap-0.5">
            <Text className="text-sm font-bold text-foreground">{name}</Text>
            <Text className="text-xs text-muted">
              {t("goals.dashboard.progress_amount", { saved: savedLabel, target: targetLabel })}
            </Text>
          </View>
          {onPress && <ArthanaIcon name="chevronRight" size={16} color={muted} />}
        </View>
        <View className="flex-row items-center gap-2">
          <ArthanaProgressTrack value={percent} className="flex-1" />
          <Text className="text-xs font-bold tabular-nums text-foreground">{percent}%</Text>
        </View>
      </ArthanaPressableSurface>
    );
  }

  const deadline = goal.deadline
    ? formatCalendarDate(goal.deadline, i18n.resolvedLanguage ?? "id")
    : t("goals.no_deadline");
  const status = goal.archivedOn
    ? t("goals.archive.status", {
        date: formatCalendarDate(goal.archivedOn, i18n.resolvedLanguage ?? "id"),
      })
    : isComplete
      ? t("goals.completed")
      : overdue
        ? t("goals.overdue")
        : deadline;
  const statusIcon = goal.archivedOn
    ? "documentText"
    : isComplete
      ? "checkCircle"
      : overdue
        ? "alertCircle"
        : "calendar";

  const card = (
    <ArthanaCard className="p-4">
      <ArthanaCard.Body className="gap-3.5">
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
                name={statusIcon}
                size={13}
                color={goal.archivedOn ? muted : isComplete ? accent : overdue ? warning : muted}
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
          <ArthanaProgressTrack
            accessible
            accessibilityLabel={name}
            value={percent}
            className="h-2"
          />
          <Text className="text-xs leading-4 text-muted">
            {t("goals.of_target", { amount: targetLabel })}
          </Text>
        </View>
      </ArthanaCard.Body>
    </ArthanaCard>
  );

  if (!onPress) return card;

  return (
    <ArthanaPressableSurface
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
    </ArthanaPressableSurface>
  );
}
