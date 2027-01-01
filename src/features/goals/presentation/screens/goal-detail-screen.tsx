import { useSheetSession } from "@/shared/hooks/useSheetSession";
import { toLocalTimeLabel, formatCalendarDate } from "@/core/utils/date";
import { Fragment, useState } from "react";
import { useRouter } from "expo-router";
import { useThemeColor } from "heroui-native/hooks";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { formatRupiahDisplay } from "@/core/utils/currency";
import { AppBarWrapper, BodyWrapper, FooterWrapper } from "@/shared/components/layout";
import {
  ArthanaActionMenu,
  ArthanaButton,
  ArthanaCatMascot,
  ArthanaDialog,
  ArthanaEmptyState,
  ArthanaGroupedCard,
  ArthanaIcon,
  ArthanaIconBox,
  ArthanaSectionHeader,
} from "@/shared/components/ui";
import { useResponsive } from "@/shared/hooks/useResponsive";
import { getGoalDate, getGoalProgress, getSavedAmount } from "../../domain/goal";
import { GoalContributionSheet } from "../components/goal-contribution-sheet";
import { GoalFormSheet } from "../components/goal-form-sheet";
import { GoalPlanCallout } from "../components/goal-plan-callout";
import { GoalProgressCard } from "../components/goal-progress-card";
import { useFinanceStore } from "@/features/finance/presentation";

export function GoalDetailScreen({ goalId }: { goalId?: string }) {
  const router = useRouter();
  const { t, i18n } = useTranslation();
  const { isTabletLayout } = useResponsive();
  const insets = useSafeAreaInsets();
  const accentForeground = useThemeColor("accent-foreground");
  const goal = useFinanceStore((state) => state.goals.find(({ id }) => id === goalId));
  const updateGoal = useFinanceStore((state) => state.updateGoal);
  const recordContribution = useFinanceStore((state) => state.recordContribution);
  const archiveGoal = useFinanceStore((state) => state.archiveGoal);
  const pocketEdits = useFinanceStore((state) => state.pockets);
  const {
    session: sheet,
    open: openSession,
    onOpenChange,
  } = useSheetSession<{ kind: "edit" | "contribution" }>();
  const [archiveOpen, setArchiveOpen] = useState(false);
  const [isArchiving, setIsArchiving] = useState(false);

  const goBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace("/(tabs)/goals");
  };
  const openSheet = (kind: "edit" | "contribution") => openSession({ kind });

  const header = (
    <AppBarWrapper
      className="px-5 tablet:px-8"
      title={t("goals.detail")}
      backAccessibilityLabel={t("goals.back")}
      onBackPress={goBack}
      rightElement={
        goal &&
        !goal.archivedOn &&
        !isArchiving && (
          <ArthanaActionMenu
            accessibilityLabel={t("goals.actions")}
            items={[
              {
                id: "edit",
                label: t("goals.edit"),
                icon: "edit",
                onPress: () => openSheet("edit"),
              },
              {
                id: "archive",
                label: t("goals.archive.action"),
                icon: "documentText",
                onPress: () => setArchiveOpen(true),
              },
            ]}
          />
        )
      }
    />
  );

  if (!goal) {
    return (
      <BodyWrapper header={header} noPadding scrollable withScrollShadow>
        <View className="mx-auto w-full max-w-2xl px-5 pt-4">
          <ArthanaEmptyState title={t("goals.not_found")} />
        </View>
      </BodyWrapper>
    );
  }

  const name = goal.name || t(`goals.samples.${goal.id}`);
  const today = getGoalDate();
  const saved = getSavedAmount(goal);
  const prefix = t("dashboard.currency_prefix");
  const language = i18n.resolvedLanguage ?? "id";
  const { isComplete, overdue, monthlyAmount, remaining } = getGoalProgress(
    goal.targetAmount,
    saved,
    goal.deadline,
    today
  );
  const history = [
    ...goal.contributions.map((entry) => ({
      ...entry,
      description: entry.pocket
        ? (pocketEdits[entry.pocket.id]?.name ?? entry.pocket.name)
        : undefined,
    })),
    ...(goal.movements ?? [])
      .filter((movement) => !movement.toPocketId)
      .map(({ id, amount, date }) => ({
        id,
        date,
        amount: -amount,
        description: t("goals.contribution.released"),
      })),
  ].sort((first, second) => second.date.localeCompare(first.date));

  const contributionButton = !goal.archivedOn && !isComplete && (
    <ArthanaButton
      size="md"
      accessibilityLabel={t("goals.contribution.add")}
      onPress={() => openSheet("contribution")}
    >
      <ArthanaIcon name="add" size={19} color={accentForeground} />
      <ArthanaButton.Label className="font-semibold">
        {t("goals.contribution.add")}
      </ArthanaButton.Label>
    </ArthanaButton>
  );

  return (
    <BodyWrapper
      noPadding
      header={header}
      scrollable
      withScrollShadow
      footer={
        !isTabletLayout &&
        contributionButton && (
          <FooterWrapper withBorder className="bg-background px-5">
            {contributionButton}
          </FooterWrapper>
        )
      }
    >
      <View
        className="mx-auto w-full max-w-2xl px-5 pt-4 tablet:max-w-5xl tablet:px-8"
        style={{
          paddingBottom: isTabletLayout || !contributionButton ? Math.max(insets.bottom, 16) : 8,
        }}
      >
        <View className="gap-5 tablet:flex-row tablet:items-start tablet:gap-6">
          <View className="gap-3 tablet:w-[42%]">
            <GoalProgressCard goal={goal} today={today} />
            {!goal.archivedOn &&
              (isComplete ? (
                <View className="flex-row items-center gap-3 rounded-2xl border border-accent-soft-hover bg-accent-soft px-3.5 py-2">
                  <ArthanaCatMascot pose="pose_06_target_tercapai" size={60} />
                  <Text className="flex-1 text-sm font-semibold leading-5 text-foreground">
                    {t("goals.plan.celebrate")}
                  </Text>
                </View>
              ) : (
                <>
                  <View className="flex-row flex-wrap items-baseline justify-between gap-x-2 rounded-2xl bg-surface-secondary px-3.5 py-2.5">
                    <Text className="text-sm text-muted">{t("goals.remaining")}</Text>
                    <Text className="text-sm font-bold tabular-nums text-foreground">
                      {formatRupiahDisplay(remaining, prefix)}
                    </Text>
                  </View>
                  {monthlyAmount !== null ? (
                    <GoalPlanCallout amount={monthlyAmount} />
                  ) : (
                    <View className="flex-row items-center gap-3 rounded-2xl border border-border bg-surface p-3">
                      <ArthanaIconBox
                        name={overdue ? "alertCircle" : "calendar"}
                        tone={overdue ? "warning" : "neutral"}
                        boxSize={36}
                        size={18}
                      />
                      <Text className="flex-1 text-xs leading-5 text-muted">
                        {t(overdue ? "goals.plan.overdue_hint" : "goals.plan.no_date_hint")}
                      </Text>
                    </View>
                  )}
                </>
              ))}
            {isTabletLayout && contributionButton}
          </View>

          <View className="gap-3 tablet:min-w-0 tablet:flex-1">
            <ArthanaSectionHeader title={t("goals.contribution.history")} />
            {history.length === 0 ? (
              <ArthanaEmptyState
                title={t("goals.contribution.empty_title")}
                description={t("goals.contribution.empty_description")}
              />
            ) : (
              <ArthanaGroupedCard>
                {history.map((entry, index) => (
                  <Fragment key={entry.id}>
                    {index > 0 && <ArthanaGroupedCard.Divider />}
                    <ArthanaGroupedCard.Row className="gap-3 py-3">
                      <ArthanaIconBox
                        name={entry.amount < 0 ? "expenseArrow" : "incomeArrow"}
                        tone={entry.amount < 0 ? "neutral" : "accent"}
                        boxSize={35}
                        size={17}
                      />
                      <View className="min-w-0 flex-1 flex-row flex-wrap items-center justify-between gap-x-3 gap-y-1">
                        <View className="min-w-0 shrink gap-0.5">
                          <Text className="text-sm font-medium text-foreground">
                            {formatCalendarDate(entry.date, language)}
                          </Text>
                          {entry.description && (
                            <Text className="text-xs text-muted">{entry.description}</Text>
                          )}
                        </View>
                        <Text className="text-sm font-bold tabular-nums text-foreground">
                          {entry.amount > 0 ? "+" : ""}
                          {formatRupiahDisplay(entry.amount, prefix)}
                        </Text>
                      </View>
                    </ArthanaGroupedCard.Row>
                  </Fragment>
                ))}
              </ArthanaGroupedCard>
            )}
          </View>
        </View>
      </View>
      {!goal.archivedOn && sheet?.kind === "edit" && (
        <GoalFormSheet
          key={sheet.key}
          isOpen={sheet.isOpen}
          onOpenChange={onOpenChange}
          initialValues={{ ...goal, name }}
          savedAmount={saved}
          onSave={(settings) => updateGoal(goal.id, settings)}
        />
      )}
      {!goal.archivedOn && sheet?.kind === "contribution" && (
        <GoalContributionSheet
          key={sheet.key}
          goalName={name}
          isOpen={sheet.isOpen}
          onOpenChange={onOpenChange}
          onSave={(amount, pocket, confirmedBudget) => {
            const now = new Date();
            const timeLabel = toLocalTimeLabel(now);
            return recordContribution(
              goal.id,
              { amount, date: getGoalDate(now), timeLabel },
              pocket,
              confirmedBudget
            );
          }}
        />
      )}
      <ArthanaDialog
        isOpen={archiveOpen && !goal.archivedOn}
        onOpenChange={setArchiveOpen}
        presentation={isTabletLayout ? "modal" : "portal"}
        title={t("goals.archive.title")}
        description={t("goals.archive.description", { name })}
        cancelLabel={t("calendar.cancel")}
        confirmLabel={t("goals.archive.action")}
        isConfirmDisabled={isArchiving}
        onConfirm={async () => {
          setIsArchiving(true);
          try {
            await archiveGoal(goal.id);
          } finally {
            setIsArchiving(false);
          }
        }}
      />
    </BodyWrapper>
  );
}
