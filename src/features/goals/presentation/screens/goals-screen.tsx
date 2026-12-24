import { useState } from "react";
import { useRouter } from "expo-router";
import { Card } from "heroui-native/card";
import { useThemeColor } from "heroui-native/hooks";
import { useTranslation } from "react-i18next";
import { ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { formatRupiahDisplay } from "@/core/utils/currency";
import { BodyWrapper, FLOATING_TAB_BAR_OFFSET } from "@/shared/components/layout";
import {
  ArthanaButton,
  ArthanaCatMascot,
  ArthanaIcon,
  ArthanaTab,
  Button,
} from "@/shared/components/ui";
import { useResponsive } from "@/shared/hooks/useResponsive";
import { getGoalDate, getSavedAmount } from "../../domain/goal";
import { GoalProgressCard } from "../components/goal-progress-card";
import { GoalFormSheet } from "../components/goal-form-sheet";
import { GoalSearchButton } from "../components/goal-search-button";
import { useFinanceStore } from "@/features/finance/presentation/store/finance-store";

const GOAL_FILTERS = ["all", "active", "completed"] as const;
type GoalFilter = (typeof GOAL_FILTERS)[number];
const SCREEN_WIDTH = "mx-auto w-full max-w-2xl px-5 tablet:max-w-5xl tablet:px-8";

export function GoalsScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const { isTabletLayout } = useResponsive();
  const insets = useSafeAreaInsets();
  const [accentForeground, accent] = useThemeColor(["accent-foreground", "accent"]);
  const goals = useFinanceStore((state) => state.goals);
  const createGoal = useFinanceStore((state) => state.createGoal);
  const [filter, setFilter] = useState<GoalFilter>("all");
  const [isCreating, setIsCreating] = useState(false);
  const [formSession, setFormSession] = useState(0);
  const [mascotSize, setMascotSize] = useState(0);
  const today = getGoalDate();
  const goalAmounts = goals.map((goal) => ({ goal, saved: getSavedAmount(goal) }));
  const total = goalAmounts.reduce((sum, item) => sum + item.saved, 0);
  const completed = goalAmounts.filter(({ goal, saved }) => saved >= goal.targetAmount).length;
  const visibleGoals = goalAmounts.filter(
    ({ goal, saved }) => filter === "all" || saved >= goal.targetAmount === (filter === "completed")
  );
  const bottomInset = Math.max(insets.bottom, 16) + (isTabletLayout ? 0 : FLOATING_TAB_BAR_OFFSET);
  const addLabel = t("goals.create");

  const openForm = () => {
    setFormSession((session) => session + 1);
    setIsCreating(true);
  };

  const header = (
    <View className={`${SCREEN_WIDTH} flex-row items-center justify-between gap-3 pb-3 pt-3`}>
      <View className="min-w-0 flex-1 gap-0.5">
        <Text
          accessibilityRole="header"
          className="text-[26px] font-extrabold tracking-tight text-foreground"
        >
          {t("goals.title")}
        </Text>
        <Text className="text-[13px] leading-5 text-muted">{t("goals.subtitle")}</Text>
      </View>
      <GoalSearchButton goals={goals} today={today} showLabel={isTabletLayout} />
    </View>
  );

  const summary = (
    <Card
      variant="default"
      className="w-full overflow-hidden rounded-3xl border border-border bg-surface p-0"
    >
      <Card.Body className="gap-3 p-4 tablet:p-5">
        <View className="gap-1">
          <Text className="text-xs font-semibold text-muted">{t("goals.total_saved")}</Text>
          <Text className="text-[27px] font-extrabold tabular-nums tracking-tight text-foreground tablet:text-[30px]">
            {formatRupiahDisplay(total, t("dashboard.currency_prefix"))}
          </Text>
        </View>
        <View className="flex-row border-t border-border/60 pt-3">
          <View className="flex-1 flex-row flex-wrap items-baseline gap-x-2">
            <View className="flex-row items-center gap-1.5">
              <View aria-hidden>
                <ArthanaIcon name="trendingUp" size={15} color={accent} />
              </View>
              <Text className="text-base font-bold tabular-nums text-foreground">
                {goals.length - completed}
              </Text>
            </View>
            <Text className="shrink text-xs font-medium text-muted">{t("goals.active_goals")}</Text>
          </View>
          <View className="flex-1 flex-row flex-wrap items-baseline gap-x-2 border-l border-border/60 pl-3">
            <View className="flex-row items-center gap-1.5">
              <View aria-hidden>
                <ArthanaIcon name="trophy" size={15} color={accent} />
              </View>
              <Text className="text-base font-bold tabular-nums text-foreground">{completed}</Text>
            </View>
            <Text className="shrink text-xs font-medium text-muted">{t("goals.completed")}</Text>
          </View>
        </View>
        <ArthanaButton size="sm" onPress={openForm}>
          <ArthanaIcon name="add" size={16} color={accentForeground} />
          <Button.Label className="shrink font-semibold">{addLabel}</Button.Label>
        </ArthanaButton>
      </Card.Body>
    </Card>
  );

  const filters = goals.length > 0 && (
    <ArthanaTab
      items={GOAL_FILTERS.map((value) => ({ value, label: t(`goals.filters.${value}`) }))}
      value={filter}
      onValueChange={setFilter}
      accessibilityLabel={t("goals.filter_label")}
      preferredTabWidth="fill"
    />
  );

  const list =
    visibleGoals.length > 0 ? (
      <View className="gap-3">
        {visibleGoals.map(({ goal }) => (
          <GoalProgressCard
            key={goal.id}
            goal={goal}
            today={today}
            onPress={() => router.push({ pathname: "/goal/[id]", params: { id: goal.id } })}
          />
        ))}
      </View>
    ) : (
      <Card variant="default" className="rounded-3xl border border-border bg-surface px-5 py-6">
        <Card.Body className="items-center gap-2">
          <ArthanaIcon
            name={filter === "completed" ? "checkCircle" : "goalsOutline"}
            size={27}
            color={accent}
          />
          <Text
            accessibilityRole="header"
            className="text-center text-base font-bold text-foreground"
          >
            {t(goals.length === 0 ? "goals.empty.all" : `goals.empty.${filter}`)}
          </Text>
          {goals.length === 0 && (
            <Text className="text-center text-sm leading-5 text-muted">
              {t("goals.empty.description")}
            </Text>
          )}
        </Card.Body>
      </Card>
    );

  return (
    <BodyWrapper noPadding scrollable={!isTabletLayout} header={header}>
      {isTabletLayout ? (
        <View className={`${SCREEN_WIDTH} flex-1 flex-row items-stretch gap-6 pt-2`}>
          <View className="w-[38%] gap-6" style={{ paddingBottom: bottomInset }}>
            {summary}
            <View
              className="mx-3 min-h-0 flex-1 items-center justify-center"
              onLayout={({ nativeEvent: { layout } }) =>
                setMascotSize(Math.floor(Math.min(layout.width, layout.height)))
              }
            >
              {mascotSize > 0 && <ArthanaCatMascot pose="pose_19_kejar_target" size={mascotSize} />}
            </View>
          </View>
          <View className="min-w-0 flex-1 gap-3">
            {filters}
            <ScrollView
              className="flex-1"
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingBottom: bottomInset }}
            >
              {list}
            </ScrollView>
          </View>
        </View>
      ) : (
        <>
          <View className={SCREEN_WIDTH}>{summary}</View>
          {filters && <View className={`${SCREEN_WIDTH} py-3`}>{filters}</View>}
          <View
            className={`${SCREEN_WIDTH} ${filters ? "" : "pt-3"}`}
            style={{ paddingBottom: bottomInset }}
          >
            {list}
          </View>
        </>
      )}
      {formSession > 0 && (
        <GoalFormSheet
          key={formSession}
          isOpen={isCreating}
          onOpenChange={setIsCreating}
          onSave={(settings) => {
            if (!createGoal(settings)) return false;
            if (filter === "completed") setFilter("active");
            return true;
          }}
        />
      )}
    </BodyWrapper>
  );
}
