import { useTabContentInsets } from "@/shared/hooks/useTabContentInsets";
import { getDashboardSummary } from "../../domain/dashboard-summary";
import { ArthanaScrollShadow } from "@/shared/components/ui";
import { useSessionStore, selectGooglePhoto } from "@/features/auth/presentation/session-api";
import { useGreetingNameEditor } from "@/features/auth/presentation/hooks/useGreetingNameEditor";
import { GreetingNameSheet } from "@/features/auth/presentation/components/GreetingNameSheet";
import React, { useState } from "react";
import { View } from "react-native";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import Animated, {
  runOnJS,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { BUDGET_CATEGORY_CATALOG } from "@/core/utils/budget-category-catalog";
import { getBudgetCategoryIds } from "@/features/budget/domain/autoBudgetConfig";
import { useBudgetPeriodMethod } from "@/features/budget/presentation/hooks/useBudgetPeriodMethod";
import { getBudgetBucketLabelKey } from "@/features/budget/presentation/utils/budget-bucket-label";
import type { DashboardActivePocket } from "../models/dashboard-model";
import { DashboardCategoryList } from "../components/DashboardCategoryList";
import { DashboardGoldVaultCard } from "@/features/gold-vault/presentation/components/DashboardGoldVaultCard";
import { DashboardGoalsCard } from "../components/DashboardGoalsCard";
import { DashboardHeroHeader } from "../components/DashboardHeroHeader";
import { DashboardHighlightCard } from "../components/DashboardHighlightCard";
import { DashboardInsightCard } from "../components/DashboardInsightCard";
import { DashboardTopBar } from "../components/DashboardTopBar";
import { useDashboardGreeting } from "../hooks/useDashboardGreeting";
import { DashboardWalletCard } from "../components/DashboardWalletCard";
import { useAllPockets } from "@/features/pockets/presentation/hooks/useAllPockets";
import { useOpenPocketDetail } from "@/features/pockets/presentation/hooks/useOpenPocketDetail";
import { selectCurrentAllocations, useFinanceStore } from "@/features/finance/presentation";

export function DashboardScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const greetingKey = useDashboardGreeting();
  const greeting = t(greetingKey);
  const { insets, isTabletLayout, floatingRailInset, bottomContentInset } = useTabContentInsets();
  const contentInsetStyle = floatingRailInset ? { paddingLeft: floatingRailInset } : undefined;

  const photoUrl = useSessionStore(selectGooglePhoto);
  const nameEditor = useGreetingNameEditor();
  const userName =
    nameEditor.displayName?.split(/\s+/)[0] ||
    t(nameEditor.isGoogleConnected ? "dashboard.google_name" : "dashboard.guest_name");
  const userInitial = userName.charAt(0);
  const transactions = useFinanceStore((state) => state.transactions);
  const goals = useFinanceStore((state) => state.goals);
  const allocations = useFinanceStore(selectCurrentAllocations);
  const budgetMethod = useBudgetPeriodMethod();
  const summary = getDashboardSummary(transactions, goals, allocations);
  const { milestone, spending } = summary;
  const insightMessage = milestone
    ? t("goals.dashboard.milestone", { name: milestone.name || t(`goals.samples.${milestone.id}`) })
    : t("dashboard.insight.fallback");
  const highlightBudget = {
    id: "monthly-budget",
    pocketNameKey: "dashboard.highlight.monthly_budget_left",
    impulsiveCount: summary.impulsiveCount,
    impulsiveThisWeekAmount: summary.impulsiveThisWeekAmount,
    dailyLimitAmount: spending.dailyLimit,
    weeklyLimitAmount: spending.weeklyLimit,
    remainingAmount: spending.remainingSpending,
    progressPercent:
      spending.totalAllocated > 0
        ? Math.round((spending.remainingSpending / spending.totalAllocated) * 100)
        : 0,
  };
  const categoryOrder = getBudgetCategoryIds(budgetMethod);
  const categories = [...summary.categories]
    .sort((left, right) => categoryOrder.indexOf(left.id) - categoryOrder.indexOf(right.id))
    .map(({ id, amount, progressPercent }) => ({
      id,
      amount,
      progressPercent,
      nameKey: getBudgetBucketLabelKey(budgetMethod, id),
      iconName: BUDGET_CATEGORY_CATALOG[id].iconName,
    }));
  const { pockets } = useAllPockets();
  const openPocketDetail = useOpenPocketDetail();
  const [tabletBudgetHeight, setTabletBudgetHeight] = useState<number>();
  const [isStickyVisible, setIsStickyVisible] = useState(false);
  const scrollY = useSharedValue(0);
  const heroHeight = useSharedValue(220);

  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (event) => {
      scrollY.value = event.contentOffset.y;
      const threshold = Math.max(heroHeight.value - insets.top - 24, 120);
      const shouldShow = event.contentOffset.y > threshold;
      runOnJS(setIsStickyVisible)(shouldShow);
    },
  });

  const stickyHeaderStyle = useAnimatedStyle(() => {
    const threshold = Math.max(heroHeight.value - insets.top - 24, 120);
    const visible = scrollY.value > threshold;

    return {
      transform: [
        {
          translateY: withTiming(visible ? 0 : -120, { duration: 220 }),
        },
      ],
      opacity: withTiming(visible ? 1 : 0, { duration: 180 }),
    };
  });

  const handleOpenFinancialReport = () => {
    router.push({ pathname: "/financial-report", params: { month: summary.today.slice(0, 7) } });
  };

  const handleOpenNotifications = () => router.push("/notifications");
  const handleOpenProfile = () => router.push("/profile");
  const handleOpenSettings = () => {
    router.push("/settings");
  };

  const handlePressCategory = (category: DashboardActivePocket) => {
    router.push({ pathname: "/category/[id]", params: { id: category.id } });
  };
  const handleOpenAllPockets = () => router.push("/pockets");

  return (
    <View className="flex-1 bg-background">
      <Animated.View
        pointerEvents={isStickyVisible ? "auto" : "none"}
        style={[stickyHeaderStyle, { paddingTop: insets.top + 10 }]}
        className="absolute left-0 right-0 top-0 z-20 rounded-b-3xl bg-accent px-5 pb-3.5 shadow-md tablet:px-8"
      >
        <View style={contentInsetStyle} className="items-center">
          <View className="w-full max-w-2xl tablet:max-w-5xl">
            <DashboardTopBar
              greeting={greeting}
              userName={userName}
              userInitial={userInitial}
              photoUrl={photoUrl}
              onPressProfile={handleOpenProfile}
              onPressGreeting={nameEditor.open}
              onPressNotifications={handleOpenNotifications}
              onPressSettings={handleOpenSettings}
            />
          </View>
        </View>
      </Animated.View>

      <ArthanaScrollShadow className="flex-1" size={bottomContentInset} visibility="bottom">
        <Animated.ScrollView
          onScroll={scrollHandler}
          scrollEventThrottle={16}
          showsVerticalScrollIndicator={false}
          contentInsetAdjustmentBehavior="never"
          contentContainerStyle={{
            paddingBottom: bottomContentInset,
          }}
          className="flex-1"
        >
          <View pointerEvents="none" className="absolute -top-96 left-0 right-0 h-96 bg-accent" />

          <View
            onLayout={(event) => {
              heroHeight.value = event.nativeEvent.layout.height;
            }}
          >
            <DashboardHeroHeader
              greeting={greeting}
              userName={userName}
              userInitial={userInitial}
              photoUrl={photoUrl}
              monthlyRemainingBudget={spending.remainingSpending}
              monthlySpentAmount={spending.totalExpense}
              contentInsetLeft={floatingRailInset}
              onPressProfile={handleOpenProfile}
              onPressGreeting={nameEditor.open}
              onPressNotifications={handleOpenNotifications}
              onPressSettings={handleOpenSettings}
            />
          </View>

          <View style={contentInsetStyle} className={isTabletLayout ? "-mt-16" : undefined}>
            {isTabletLayout ? (
              <View className="mx-auto w-full max-w-5xl flex-row items-start gap-6 px-8">
                <View className="flex-1 gap-4">
                  <DashboardHighlightCard
                    budget={highlightBudget}
                    onPress={handleOpenFinancialReport}
                    onLayout={({ nativeEvent }) => setTabletBudgetHeight(nativeEvent.layout.height)}
                    className="w-full"
                  />

                  <DashboardCategoryList
                    categories={categories}
                    onPressCategory={handlePressCategory}
                    className="w-full gap-3"
                  />

                  <DashboardGoldVaultCard
                    onPress={() => router.push("/(tabs)/gold-vault")}
                    className="w-full"
                  />
                </View>

                <View className="flex-[1.2] gap-4">
                  <DashboardWalletCard
                    className="w-full"
                    minHeight={tabletBudgetHeight}
                    pockets={pockets}
                    onPressPocket={openPocketDetail}
                    onPressSeeAll={handleOpenAllPockets}
                  />

                  <DashboardGoalsCard className="w-full" />

                  <DashboardInsightCard
                    title="Arthana Pulse"
                    message={insightMessage}
                    className="w-full"
                  />
                </View>
              </View>
            ) : (
              <>
                <DashboardHighlightCard
                  budget={highlightBudget}
                  onPress={handleOpenFinancialReport}
                />

                <DashboardWalletCard
                  pockets={pockets}
                  onPressPocket={openPocketDetail}
                  onPressSeeAll={handleOpenAllPockets}
                />

                <DashboardCategoryList
                  categories={categories}
                  onPressCategory={handlePressCategory}
                />

                <DashboardGoalsCard />

                <DashboardGoldVaultCard onPress={() => router.push("/(tabs)/gold-vault")} />

                <DashboardInsightCard title="Arthana Pulse" message={insightMessage} />
              </>
            )}
          </View>
        </Animated.ScrollView>
      </ArthanaScrollShadow>
      <GreetingNameSheet {...nameEditor.sheetProps} />
    </View>
  );
}
