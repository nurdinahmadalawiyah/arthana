import { useEffect, useState } from "react";
import { Pressable, Text, View } from "react-native";
import { useIsFocused, useRouter } from "expo-router";
import { Card } from "heroui-native/card";
import { useThemeColor } from "heroui-native/hooks";
import { useTranslation } from "react-i18next";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { log } from "@/core/logger/logger";
import { formatRupiahDisplay } from "@/core/utils/currency";
import { getGoalContributionTotal } from "@/features/goals/domain/goal";
import { GoalMonthlySummary } from "@/features/goals/presentation/components/goal-monthly-summary";
import { EXPENSE_CATEGORIES } from "@/features/transactions/domain/transactionConfig";
import {
  getLocalTransactionDate,
  getPreviewSpending,
} from "@/features/transactions/domain/transactionEntry";
import { useExpenseSubcategories } from "@/features/transactions/presentation/hooks/useExpenseSubcategories";
import { usePreviewTransactions } from "@/features/transactions/presentation/hooks/usePreviewTransactions";
import { ArthanaIcon } from "@/shared/components/icons";
import { AppBarWrapper, BodyWrapper } from "@/shared/components/layout";
import {
  ArthanaBottomSheet,
  ArthanaButton,
  ArthanaCatMascot,
  ArthanaLinkButton,
  ArthanaSectionHeader,
} from "@/shared/components/ui";
import { useResponsive } from "@/shared/hooks/useResponsive";
import { pocketUseCases } from "@/core/di/finance";
import type { PocketEntity } from "@/features/pockets/domain/entities/pocket-entity";
import { getBudgetCategory, type BudgetCategory } from "@/core/utils/budget-category-catalog";
import { getCategoryExpenseBreakdown } from "../../domain/categoryExpenseBreakdown";
import { CategoryExpenseList } from "../components/CategoryExpenseList";
import { CategoryPocketList } from "@/features/pockets/presentation/components/CategoryPocketList";
import { CategorySpendingChart } from "../components/CategorySpendingChart";
import { CreatePocketSheet } from "@/features/pockets/presentation/components/CreatePocketSheet";
import { useOpenPocketDetail } from "@/features/pockets/presentation/hooks/useOpenPocketDetail";
import { useFinanceStore } from "@/features/finance/presentation/store/finance-store";

export interface CategoryDetailScreenProps {
  categoryId?: string;
}

const ALLOCATION_PRESETS = [2_000_000, 3_000_000, 4_000_000, 5_000_000];
const POCKET_PREVIEW_LIMIT = 7;

export function CategoryDetailScreen({ categoryId }: CategoryDetailScreenProps) {
  const isFocused = useIsFocused();
  const router = useRouter();
  const openPocketDetail = useOpenPocketDetail();
  const { t, i18n } = useTranslation();
  const insets = useSafeAreaInsets();
  const { isTabletLayout } = useResponsive();
  const [accentColor, foregroundColor] = useThemeColor(["accent", "foreground"]);

  const category = getBudgetCategory(categoryId);
  const allocations = useFinanceStore((state) => state.categoryAllocations);
  const updateAllocation = useFinanceStore((state) => state.updateCategoryAllocation);
  const transactions = useFinanceStore((state) => state.transactions);
  const allocatedAmount = allocations[category.id] ?? 0;
  const spendingId = EXPENSE_CATEGORIES.find((id) => id === category.id);
  const today = getLocalTransactionDate(new Date());
  const month = today.slice(0, 7);
  const previewTransactions = usePreviewTransactions(i18n.resolvedLanguage ?? "id");
  const { customSubcategories, getLabel } = useExpenseSubcategories();
  const expenseBreakdown = spendingId
    ? getCategoryExpenseBreakdown(previewTransactions, spendingId, month, customSubcategories)
    : undefined;
  const spending = getPreviewSpending(transactions, allocations, today);
  const impulsiveCount = transactions.filter(
    (tx) =>
      tx.type === "expense" &&
      tx.categoryId === category.id &&
      tx.isImpulsive &&
      tx.date.startsWith(month)
  ).length;
  const goals = useFinanceStore((state) => state.goals);
  const spentAmount = spendingId
    ? spending.spentByCategory[spendingId]
    : goals.reduce((sum, goal) => sum + getGoalContributionTotal(goal, month), 0);
  const [isEditAllocationOpen, setIsEditAllocationOpen] = useState(false);
  const [isCreatePocketOpen, setIsCreatePocketOpen] = useState(false);
  const [tabletMascotSize, setTabletMascotSize] = useState(0);
  const [savedPockets, setSavedPockets] = useState<PocketEntity[]>([]);
  const [hasLoadError, setHasLoadError] = useState(false);
  const [pocketListVersion, setPocketListVersion] = useState(0);
  const [savedCategories, setSavedCategories] = useState<BudgetCategory[]>([]);

  const handlePocketCreated = (targetCategories: BudgetCategory[]) => {
    if (targetCategories.some(({ id }) => id === category.id)) {
      setSavedCategories([]);
      setPocketListVersion((version) => version + 1);
    } else {
      setSavedCategories(targetCategories);
    }
  };

  useEffect(() => {
    if (!isFocused) return;

    let active = true;
    pocketUseCases
      .listCategoryPockets(category.id)
      .then((pockets) => {
        if (active) {
          setSavedPockets(pockets);
          setHasLoadError(false);
        }
      })
      .catch((error) => {
        log.error("Failed to load category pockets:", error);
        if (active) setHasLoadError(true);
      });
    return () => {
      active = false;
    };
  }, [category.id, isFocused, pocketListVersion]);

  const remainingAmount = Math.max(0, allocatedAmount - spentAmount);
  const progressPercent = Math.min(
    100,
    Math.round((spentAmount / Math.max(1, allocatedAmount)) * 100)
  );
  const summarySection = (
    <View className="gap-4">
      <Card
        variant="default"
        className="w-full rounded-3xl border border-border bg-surface p-4 tablet:p-5"
      >
        <Card.Body className="gap-4">
          <View className="flex-row items-center justify-between gap-3">
            <View className="flex-1 gap-1">
              <Text className="text-[12px] font-medium text-muted">
                {t("dashboard.category_detail.remaining_budget")}
              </Text>
              <Text
                style={{ fontVariant: ["tabular-nums"] }}
                className="text-[26px] font-extrabold tracking-tight text-foreground"
              >
                {formatRupiahDisplay(remainingAmount, "Rp")}
              </Text>
            </View>
            <View className="h-11 w-11 items-center justify-center rounded-2xl bg-accent-soft">
              <ArthanaIcon name={category.iconName} size={22} color={accentColor} />
            </View>
          </View>

          <View className="gap-1.5">
            <View className="h-2 w-full overflow-hidden rounded-full bg-default">
              <View
                style={{ width: `${progressPercent}%` }}
                className="h-full rounded-full bg-accent"
              />
            </View>
            <View className="flex-row items-center justify-between">
              <Text className="text-[12px] text-muted">
                {t("dashboard.category_detail.spent_label", {
                  amount: formatRupiahDisplay(spentAmount, "Rp"),
                })}
              </Text>
              <Text className="text-[12px] font-semibold text-foreground">
                {t("dashboard.category_detail.of_total", {
                  percent: progressPercent,
                  total: formatRupiahDisplay(allocatedAmount, "Rp"),
                })}
              </Text>
            </View>
          </View>

          <View className="h-px w-full bg-border/60" />

          <View className="flex-row items-center justify-between gap-3">
            <View className="flex-1 gap-0.5">
              <Text className="text-[11px] font-medium text-muted">
                {t("dashboard.category_detail.daily_average")}
              </Text>
              <Text
                style={{ fontVariant: ["tabular-nums"] }}
                className="text-[14px] font-bold text-foreground"
              >
                {formatRupiahDisplay(
                  Math.floor(spentAmount / Math.max(1, Number(today.slice(-2)))),
                  "Rp"
                )}
              </Text>
            </View>
            <View className="h-7 w-px bg-border/60" />
            <View className="flex-1 gap-0.5 pl-2">
              <Text className="text-[11px] font-medium text-muted">
                {t("dashboard.category_detail.impulsive_tx")}
              </Text>
              <Text
                className={`text-[14px] font-bold ${
                  impulsiveCount > 0 ? "text-warning" : "text-accent"
                }`}
              >
                {impulsiveCount > 0
                  ? t("dashboard.category_detail.impulsive_count", {
                      count: impulsiveCount,
                    })
                  : t("dashboard.category_detail.impulsive_safe")}
              </Text>
            </View>
          </View>
        </Card.Body>
      </Card>
    </View>
  );

  const categoryPocketIds = new Set(savedPockets.map(({ id }) => id));
  const previewPockets = savedPockets.slice(0, POCKET_PREVIEW_LIMIT);

  const subPocketsSection = (
    <View className="gap-3">
      <ArthanaSectionHeader
        title={t("dashboard.category_detail.pockets_title")}
        actionLabel={t("dashboard.active_pockets.see_all")}
        onPressAction={() =>
          router.push({ pathname: "/pockets", params: { categoryId: category.id } })
        }
      />
      {hasLoadError && (
        <Text accessibilityRole="alert" className="text-sm text-danger">
          {t("dashboard.create_pocket.load_error")}
        </Text>
      )}
      {savedCategories.map((savedCategory) => (
        <ArthanaLinkButton
          key={savedCategory.id}
          className="self-start"
          onPress={() => {
            setSavedCategories([]);
            router.push({ pathname: "/category/[id]", params: { id: savedCategory.id } });
          }}
        >
          {t("dashboard.create_pocket.saved_to", { category: t(savedCategory.titleKey) })}
        </ArthanaLinkButton>
      ))}
      <CategoryPocketList
        pockets={previewPockets}
        layout="grid"
        onPressPocket={(pocket) =>
          openPocketDetail(pocket, categoryPocketIds.has(pocket.id) ? category.id : undefined)
        }
        onAddPocket={() => setIsCreatePocketOpen(true)}
      />
    </View>
  );

  const uncategorizedAmount = expenseBreakdown?.uncategorizedAmount ?? 0;
  const chartExpenses = expenseBreakdown
    ? [
        ...Array.from(expenseBreakdown.bySubcategory, ([id, { total }]) => ({
          id,
          name: getLabel(id),
          amount: total,
        })),
        ...(uncategorizedAmount > 0
          ? [
              {
                id: "uncategorized",
                name: t("dashboard.category_detail.uncategorized_expenses"),
                amount: uncategorizedAmount,
              },
            ]
          : []),
      ]
    : undefined;
  const chartPockets =
    expenseBreakdown?.byPocket ??
    savedPockets.map(({ id, name, spent }) => ({ id, name, amount: spent }));
  const donutChartSection = (
    <CategorySpendingChart
      pockets={chartPockets}
      expenses={chartExpenses}
      showHeading={!isTabletLayout}
    />
  );
  const expenseList = spendingId && expenseBreakdown && (
    <CategoryExpenseList
      categoryId={spendingId}
      month={month}
      customSubcategories={customSubcategories}
      getLabel={getLabel}
      expenseSummaries={expenseBreakdown.bySubcategory}
    />
  );
  const goalSummary = category.id === "saving-investing" && (
    <GoalMonthlySummary month={month} includeActive totalAtBottom />
  );

  return (
    <View className="flex-1">
      <BodyWrapper
        scrollable
        withScrollShadow
        noPadding
        header={<AppBarWrapper title={t(category.titleKey)} className="px-5 tablet:px-8" />}
      >
        {isTabletLayout ? (
          <View
            style={{ paddingBottom: Math.max(insets.bottom, 24) }}
            className="mx-auto w-full max-w-5xl grow flex-row items-stretch gap-6 px-8 pt-4"
          >
            <View className="w-[48%] gap-5">
              {summarySection}
              {goalSummary}
              {expenseList}
              <View
                className="mx-3 min-h-44 flex-1"
                onLayout={({ nativeEvent }) => {
                  const { width, height } = nativeEvent.layout;
                  setTabletMascotSize(Math.floor(Math.min(width, height)));
                }}
              >
                {tabletMascotSize > 0 && (
                  <View
                    pointerEvents="none"
                    className="absolute inset-0 items-center justify-center"
                  >
                    <ArthanaCatMascot
                      size={tabletMascotSize}
                      pose={impulsiveCount > 0 ? "pose_04_cek_budget" : "pose_02_catat_dulu"}
                    />
                  </View>
                )}
              </View>
            </View>

            <View className="flex-1 gap-5">
              {subPocketsSection}
              {donutChartSection}
            </View>
          </View>
        ) : (
          <View
            style={{ paddingBottom: Math.max(insets.bottom, 96) }}
            className="mx-auto w-full max-w-2xl gap-5 px-5 pt-3"
          >
            {summarySection}
            {goalSummary}
            {expenseList}
            {subPocketsSection}
            {donutChartSection}
          </View>
        )}

        <ArthanaBottomSheet
          isOpen={isEditAllocationOpen}
          onOpenChange={setIsEditAllocationOpen}
          title={t("dashboard.category_detail.edit_allocation_title")}
          description={t("dashboard.category_detail.edit_allocation_desc")}
          scrollable
          androidScrollMode="native"
        >
          <View className="gap-2.5">
            <View className="items-center">
              <ArthanaCatMascot pose="pose_24_pindah_kantong" size={72} />
            </View>
            {ALLOCATION_PRESETS.map((preset) => {
              const isSelected = allocatedAmount === preset;
              return (
                <ArthanaButton
                  key={preset}
                  variant={isSelected ? "primary" : "secondary"}
                  size="md"
                  onPress={() => {
                    updateAllocation(category.id, preset);
                    setIsEditAllocationOpen(false);
                  }}
                >
                  {formatRupiahDisplay(preset, "Rp")}
                </ArthanaButton>
              );
            })}
          </View>
        </ArthanaBottomSheet>
      </BodyWrapper>

      <CreatePocketSheet
        key={category.id}
        category={category}
        isOpen={isCreatePocketOpen}
        onOpenChange={setIsCreatePocketOpen}
        onCreated={handlePocketCreated}
      />

      <View
        pointerEvents="box-none"
        style={{
          position: "absolute",
          right: isTabletLayout ? 32 : 20,
          bottom: Math.max(insets.bottom, 20),
        }}
      >
        <Pressable
          onPress={() => setIsEditAllocationOpen(true)}
          accessibilityRole="button"
          accessibilityLabel={t("dashboard.category_detail.edit_allocation_title")}
          className="h-12 w-12 items-center justify-center rounded-full border border-border bg-surface shadow-md active:opacity-85"
        >
          <ArthanaIcon name="sliders" size={20} color={foregroundColor} />
        </Pressable>
      </View>
    </View>
  );
}
