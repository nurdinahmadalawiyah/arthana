import { useSheetSession } from "@/shared/hooks/useSheetSession";
import { useTabContentInsets } from "@/shared/hooks/useTabContentInsets";
import { ArthanaSplitLayout } from "@/shared/components/layout/ArthanaSplitLayout";
import { ArthanaMeasuredMascot } from "@/shared/components/ui/ArthanaMeasuredMascot";
import { ArthanaEmptyState } from "@/shared/components/ui/ArthanaEmptyState";
import { arthanaTypography } from "@/shared/components/ui/ArthanaTypography";
import { useState } from "react";
import { useRouter } from "expo-router";
import { useThemeColor } from "heroui-native/hooks";
import { useTranslation } from "react-i18next";
import { ScrollView, Text, View } from "react-native";
import { formatRupiahDisplay } from "@/core/utils/currency";
import { BodyWrapper } from "@/shared/components/layout";
import {
  ArthanaButton,
  ArthanaCard,
  ArthanaIcon,
  ArthanaScrollShadow,
  ArthanaTab,
} from "@/shared/components/ui";
import { getGoalDate, getSavedAmount } from "../../domain/goal";
import { GoalProgressCard } from "../components/goal-progress-card";
import { GoalFormSheet } from "../components/goal-form-sheet";
import { GoalSearchButton } from "../components/goal-search-button";
import { useFinanceStore } from "@/features/finance/presentation";

const GOAL_FILTERS = ["all", "active", "completed", "archived"] as const;
type GoalFilter = (typeof GOAL_FILTERS)[number];
const SCREEN_WIDTH = "mx-auto w-full max-w-2xl px-5 tablet:max-w-5xl tablet:px-8";

export function GoalsScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const { isTabletLayout, bottomContentInset: bottomInset } = useTabContentInsets(16);

  const [accentForeground, accent] = useThemeColor(["accent-foreground", "accent"]);
  const goals = useFinanceStore((state) => state.goals);
  const createGoal = useFinanceStore((state) => state.createGoal);
  const [filter, setFilter] = useState<GoalFilter>("all");
  const {
    session: formSession,
    open: openSession,
    onOpenChange,
  } = useSheetSession<Record<never, never>>();
  const today = getGoalDate();
  const goalAmounts = goals.map((goal) => ({ goal, saved: getSavedAmount(goal) }));
  const currentGoals = goalAmounts.filter(({ goal }) => !goal.archivedOn);
  const total = currentGoals.reduce((sum, item) => sum + item.saved, 0);
  const completed = currentGoals.filter(({ goal, saved }) => saved >= goal.targetAmount).length;
  const visibleGoals =
    filter === "archived"
      ? goalAmounts.filter(({ goal }) => Boolean(goal.archivedOn))
      : currentGoals.filter(
          ({ goal, saved }) =>
            filter === "all" || saved >= goal.targetAmount === (filter === "completed")
        );

  const addLabel = t("goals.create");

  const openForm = () => {
    openSession({});
  };

  const header = (
    <View className={`${SCREEN_WIDTH} flex-row items-center justify-between gap-3 pb-3 pt-3`}>
      <View className="min-w-0 flex-1 gap-0.5">
        <Text accessibilityRole="header" className={arthanaTypography.pageTitle}>
          {t("goals.title")}
        </Text>
        <Text className="text-[13px] leading-5 text-muted">{t("goals.subtitle")}</Text>
      </View>
      <GoalSearchButton goals={goals} today={today} showLabel={isTabletLayout} />
    </View>
  );

  const summary = (
    <ArthanaCard className="w-full overflow-hidden p-0">
      <ArthanaCard.Body className="gap-3 p-4 tablet:p-5">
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
                {currentGoals.length - completed}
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
          <ArthanaButton.Label className="shrink font-semibold">{addLabel}</ArthanaButton.Label>
        </ArthanaButton>
      </ArthanaCard.Body>
    </ArthanaCard>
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
      <ArthanaEmptyState
        variant="icon"
        icon={
          filter === "archived"
            ? "documentText"
            : filter === "completed"
              ? "checkCircle"
              : "goalsOutline"
        }
        title={t(goals.length === 0 ? "goals.empty.all" : `goals.empty.${filter}`)}
        description={goals.length === 0 ? t("goals.empty.description") : undefined}
      />
    );

  return (
    <BodyWrapper
      noPadding
      scrollable={!isTabletLayout}
      withScrollShadow
      scrollShadowProps={{ size: bottomInset, visibility: "bottom" }}
      header={header}
    >
      {isTabletLayout ? (
        <ArthanaSplitLayout variant="summary" className={SCREEN_WIDTH}>
          <ArthanaSplitLayout.Primary summary style={{ paddingBottom: bottomInset }}>
            {summary}
            <ArthanaMeasuredMascot pose="pose_19_kejar_target" />
          </ArthanaSplitLayout.Primary>
          <ArthanaSplitLayout.Secondary className="min-w-0 flex-1 gap-3">
            {filters}
            <ArthanaScrollShadow className="flex-1">
              <ScrollView
                className="flex-1"
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingBottom: bottomInset }}
              >
                {list}
              </ScrollView>
            </ArthanaScrollShadow>
          </ArthanaSplitLayout.Secondary>
        </ArthanaSplitLayout>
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
      {formSession && (
        <GoalFormSheet
          key={formSession.key}
          isOpen={formSession.isOpen}
          onOpenChange={onOpenChange}
          onSave={async (settings) => {
            if (!(await createGoal(settings))) return false;
            if (filter === "completed" || filter === "archived") setFilter("active");
            return true;
          }}
        />
      )}
    </BodyWrapper>
  );
}
