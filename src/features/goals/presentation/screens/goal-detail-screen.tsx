import { Fragment, useState } from "react";
import { useRouter } from "expo-router";
import { useThemeColor } from "heroui-native/hooks";
import { Menu } from "heroui-native/menu";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { formatRupiahDisplay } from "@/core/utils/currency";
import { AppBarWrapper, BodyWrapper, FooterWrapper } from "@/shared/components/layout";
import {
  ArthanaButton,
  ArthanaCatMascot,
  ArthanaDialog,
  ArthanaEmptyState,
  ArthanaGroupedCard,
  ArthanaIcon,
  ArthanaIconBox,
  ArthanaSectionHeader,
  Button,
  formatCalendarDate,
} from "@/shared/components/ui";
import { useResponsive } from "@/shared/hooks/useResponsive";
import { getGoalDate, getGoalProgress, getSavedAmount } from "../../domain/goal";
import { GoalContributionSheet } from "../components/goal-contribution-sheet";
import { GoalFormSheet } from "../components/goal-form-sheet";
import { GoalPlanCallout } from "../components/goal-plan-callout";
import { GoalProgressCard } from "../components/goal-progress-card";
import { useGoalPreviewStore } from "../store/goal-preview-store";

export function GoalDetailScreen({ goalId }: { goalId?: string }) {
  const router = useRouter();
  const { t, i18n } = useTranslation();
  const { isTabletLayout } = useResponsive();
  const insets = useSafeAreaInsets();
  const [foreground, accentForeground, danger] = useThemeColor([
    "foreground",
    "accent-foreground",
    "danger",
  ]);
  const goal = useGoalPreviewStore((state) => state.goals.find(({ id }) => id === goalId));
  const updateGoal = useGoalPreviewStore((state) => state.updateGoal);
  const recordContribution = useGoalPreviewStore((state) => state.recordContribution);
  const removeGoal = useGoalPreviewStore((state) => state.removeGoal);
  const pocketEdits = useGoalPreviewStore((state) => state.edits);
  const [sheet, setSheet] = useState<{
    kind: "edit" | "contribution";
    isOpen: boolean;
    key: number;
  }>();
  const [deleteOpen, setDeleteOpen] = useState(false);

  const goBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace("/(tabs)/goals");
  };
  const openSheet = (kind: "edit" | "contribution") =>
    setSheet((current) => ({ kind, isOpen: true, key: (current?.key ?? 0) + 1 }));

  const header = (
    <AppBarWrapper
      className="px-5 tablet:px-8"
      title={t("goals.detail")}
      backAccessibilityLabel={t("goals.back")}
      onBackPress={goBack}
      rightElement={
        goal && (
          <Menu>
            <Menu.Trigger asChild>
              <ArthanaButton
                variant="secondary"
                size="sm"
                isIconOnly
                className="h-9 w-9"
                accessibilityLabel={t("goals.actions")}
                hitSlop={4}
              >
                <ArthanaIcon name="moreVertical" size={18} color={foreground} />
              </ArthanaButton>
            </Menu.Trigger>
            <Menu.Portal>
              <Menu.Overlay />
              <Menu.Content presentation="popover" align="end" width={176}>
                <Menu.Item onPress={() => openSheet("edit")}>
                  <ArthanaIcon name="edit" size={17} color={foreground} />
                  <Menu.ItemTitle>{t("goals.edit")}</Menu.ItemTitle>
                </Menu.Item>
                <Menu.Item variant="danger" onPress={() => setDeleteOpen(true)}>
                  <ArthanaIcon name="trash" size={17} color={danger} />
                  <Menu.ItemTitle>{t("goals.delete.action")}</Menu.ItemTitle>
                </Menu.Item>
              </Menu.Content>
            </Menu.Portal>
          </Menu>
        )
      }
    />
  );

  if (!goal) {
    return (
      <BodyWrapper header={header} noPadding scrollable>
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

  const contributionButton = !isComplete && (
    <ArthanaButton
      size="md"
      accessibilityLabel={t("goals.contribution.add")}
      onPress={() => openSheet("contribution")}
    >
      <ArthanaIcon name="add" size={19} color={accentForeground} />
      <Button.Label className="font-semibold">{t("goals.contribution.add")}</Button.Label>
    </ArthanaButton>
  );

  return (
    <BodyWrapper
      noPadding
      header={header}
      scrollable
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
        style={{ paddingBottom: isTabletLayout || isComplete ? Math.max(insets.bottom, 16) : 8 }}
      >
        <View className="gap-5 tablet:flex-row tablet:items-start tablet:gap-6">
          <View className="gap-3 tablet:w-[42%]">
            <GoalProgressCard goal={goal} today={today} />
            {isComplete ? (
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
            )}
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
                    <View className="flex-row items-center gap-3 px-4 py-3">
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
                    </View>
                  </Fragment>
                ))}
              </ArthanaGroupedCard>
            )}
          </View>
        </View>
      </View>
      {sheet?.kind === "edit" && (
        <GoalFormSheet
          key={sheet.key}
          isOpen={sheet.isOpen}
          onOpenChange={(isOpen) =>
            setSheet((current) => (current?.key === sheet.key ? { ...current, isOpen } : current))
          }
          initialValues={{ ...goal, name }}
          savedAmount={saved}
          onSave={(settings) => updateGoal(goal.id, settings)}
        />
      )}
      {sheet?.kind === "contribution" && (
        <GoalContributionSheet
          key={sheet.key}
          goalName={name}
          isOpen={sheet.isOpen}
          onOpenChange={(isOpen) =>
            setSheet((current) => (current?.key === sheet.key ? { ...current, isOpen } : current))
          }
          onSave={(amount, pocket) => {
            const now = new Date();
            const timeLabel = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
            return recordContribution(
              goal.id,
              { amount, date: getGoalDate(now), timeLabel },
              pocket
            );
          }}
        />
      )}
      <ArthanaDialog
        isOpen={deleteOpen}
        onOpenChange={setDeleteOpen}
        presentation={isTabletLayout ? "modal" : "portal"}
        title={t("goals.delete.title")}
        description={t("goals.delete.description", { name })}
        cancelLabel={t("calendar.cancel")}
        cancelVariant="primary"
        confirmLabel={t("goals.delete.action")}
        confirmVariant="danger-soft"
        onConfirm={() => {
          removeGoal(goal.id);
          goBack();
        }}
      />
    </BodyWrapper>
  );
}
