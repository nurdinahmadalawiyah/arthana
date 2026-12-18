import { usePersonaStore } from "@/features/quiz/presentation/usePersonaStore";
import { useSessionStore } from "@/features/auth/presentation/store/session-store";
import {
  getGoalDate,
  getGoalReachedDate,
  getGoalContributionTotal,
} from "@/features/goals/domain/goal";
import { EXPENSE_CATEGORIES } from "@/features/transactions/domain/transactionConfig";
import {
  getLocalTransactionDate,
  getPreviewSpending,
} from "@/features/transactions/domain/transactionEntry";
import React, { useState } from "react";
import { View } from "react-native";
import { useRouter } from "expo-router";
import { ScrollShadow } from "heroui-native/scroll-shadow";
import { useTranslation } from "react-i18next";
import Animated, {
  runOnJS,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { FLOATING_TAB_BAR_OFFSET, NAVIGATION_RAIL_WIDTH } from "@/shared/components/layout";
import { useTabBarVariant } from "@/shared/components/layout/tabBarVariantStore";
import { useResponsive } from "@/shared/hooks/useResponsive";
import { BUDGET_CATEGORY_CATALOG } from "@/core/utils/budget-category-catalog";
import type { DashboardActivePocket } from "../../domain/dashboardConfig";
import { DashboardCategoryList } from "../components/DashboardCategoryList";
import { DashboardGoldVaultCard } from "../components/DashboardGoldVaultCard";
import { DashboardGoalsCard } from "../components/DashboardGoalsCard";
import { DashboardHeroHeader } from "../components/DashboardHeroHeader";
import { DashboardHighlightCard } from "../components/DashboardHighlightCard";
import { DashboardInsightCard } from "../components/DashboardInsightCard";
import { DashboardTopBar } from "../components/DashboardTopBar";
import { DashboardWalletCard } from "../components/DashboardWalletCard";
import { useAllPockets } from "@/features/pockets/presentation/hooks/useAllPockets";
import { useOpenPocketDetail } from "@/features/pockets/presentation/hooks/useOpenPocketDetail";
import { useFinanceStore } from "@/features/finance/presentation/store/finance-store";

export function DashboardScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { isTabletLayout } = useResponsive();
  const { variant } = useTabBarVariant();
  const floatingRailInset =
    isTabletLayout && variant !== "docked" ? NAVIGATION_RAIL_WIDTH + insets.left : 0;
  const contentInsetStyle = floatingRailInset ? { paddingLeft: floatingRailInset } : undefined;
  const bottomContentInset =
    Math.max(insets.bottom, 14) + (isTabletLayout ? 0 : FLOATING_TAB_BAR_OFFSET);

  const isGoogleConnected = useSessionStore((state) => state.session.status === "google");
  const photoUrl = useSessionStore((state) =>
    state.session.status === "google" ? state.session.identity.photoUrl : null
  );
  const profileName = useSessionStore((state) => state.session.profile?.displayName);
  const userName =
    profileName || t(isGoogleConnected ? "dashboard.google_name" : "dashboard.guest_name");
  const userInitial = userName.charAt(0);
  const transactions = useFinanceStore((state) => state.transactions);
  const goals = useFinanceStore((state) => state.goals);
  const allocations = useFinanceStore((state) => state.categoryAllocations);
  const today = getLocalTransactionDate(new Date());
  const recent = new Date();
  recent.setDate(recent.getDate() - 6);
  const weekStart = getGoalDate(recent);
  const milestone = goals
    .map((goal) => ({ goal, date: getGoalReachedDate(goal) }))
    .filter(({ date }) => date !== null && weekStart <= date && date <= today)
    .sort((first, second) => (second.date ?? "").localeCompare(first.date ?? ""))[0]?.goal;
  const insightMessage = milestone
    ? t("goals.dashboard.milestone", { name: milestone.name || t(`goals.samples.${milestone.id}`) })
    : t("dashboard.insight.fallback");
  const spending = getPreviewSpending(transactions, allocations, today);
  const highlightBudget = {
    id: "monthly-budget",
    pocketNameKey: "dashboard.highlight.monthly_budget_left",
    impulsiveCount: transactions.filter(
      (tx) => tx.type === "expense" && tx.isImpulsive && tx.date >= weekStart && tx.date <= today
    ).length,
    impulsiveThisWeekAmount: transactions
      .filter(
        (tx) => tx.type === "expense" && tx.isImpulsive && tx.date >= weekStart && tx.date <= today
      )
      .reduce((sum, tx) => sum + tx.amount, 0),
    dailyLimitAmount: spending.dailyLimit,
    weeklyLimitAmount: spending.weeklyLimit,
    remainingAmount: spending.remainingSpending,
    progressPercent:
      spending.totalAllocated > 0
        ? Math.round((spending.remainingSpending / spending.totalAllocated) * 100)
        : 0,
  };
  const categories = Object.values(BUDGET_CATEGORY_CATALOG).map((entry) => {
    const category = { id: entry.id, nameKey: entry.titleKey, iconName: entry.iconName };
    const id = EXPENSE_CATEGORIES.find((id) => id === category.id);
    if (!id) {
      const amount = goals.reduce(
        (sum, goal) => sum + getGoalContributionTotal(goal, today.slice(0, 7)),
        0
      );
      return {
        ...category,
        amount,
        progressPercent: Math.min(
          100,
          Math.round((amount / Math.max(1, allocations[category.id] ?? 0)) * 100)
        ),
      };
    }
    const spent = spending.spentByCategory[id];
    const allocated = spending.allocatedByCategory[id];
    return {
      ...category,
      amount: spent,
      progressPercent: Math.min(100, Math.round((spent / Math.max(1, allocated)) * 100)),
    };
  });
  const { pockets } = useAllPockets();
  const openPocketDetail = useOpenPocketDetail();
  const personaId = usePersonaStore((state) => state.personaId);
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

  const handleOpenTransactions = () => {
    router.push("/(tabs)/transactions");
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
              userName={userName}
              userInitial={userInitial}
              photoUrl={photoUrl}
              personaBadgeKey={`quiz.reveal.personas.${personaId}.name`}
              onPressProfileBadge={handleOpenProfile}
              onPressNotifications={handleOpenNotifications}
              onPressSettings={handleOpenSettings}
            />
          </View>
        </View>
      </Animated.View>

      <ScrollShadow className="flex-1" size={bottomContentInset} visibility="bottom">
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
              userName={userName}
              userInitial={userInitial}
              photoUrl={photoUrl}
              personaBadgeKey={`quiz.reveal.personas.${personaId}.name`}
              monthlyRemainingBudget={spending.remainingSpending}
              monthlySpentAmount={spending.totalExpense}
              contentInsetLeft={floatingRailInset}
              onPressProfileBadge={handleOpenProfile}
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
                    onPress={handleOpenTransactions}
                    className="w-full"
                  />

                  <DashboardWalletCard
                    className="w-full gap-3"
                    pockets={pockets}
                    onPressPocket={openPocketDetail}
                    onPressSeeAll={handleOpenAllPockets}
                  />

                  <DashboardGoldVaultCard
                    grams={1.45}
                    estimatedValue={1850000}
                    targetGrams={2}
                    onPress={() => router.push("/(tabs)/gold-vault")}
                    className="w-full"
                  />
                </View>

                <View className="flex-[1.2] gap-4">
                  <DashboardCategoryList
                    categories={categories}
                    onPressCategory={handlePressCategory}
                    className="w-full gap-3"
                    showSectionHeader={false}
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
                <DashboardHighlightCard budget={highlightBudget} onPress={handleOpenTransactions} />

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

                <DashboardGoldVaultCard
                  grams={1.45}
                  estimatedValue={1850000}
                  targetGrams={2}
                  onPress={() => router.push("/(tabs)/gold-vault")}
                />

                <DashboardInsightCard title="Arthana Pulse" message={insightMessage} />
              </>
            )}
          </View>
        </Animated.ScrollView>
      </ScrollShadow>
    </View>
  );
}
