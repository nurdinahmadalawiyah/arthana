import React from "react";
import { ScrollView, View, useWindowDimensions } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { FLOATING_TAB_BAR_OFFSET } from "@/shared/components/layout";
import {
  MOCK_DASHBOARD_SUMMARY,
  type DashboardActivePocket,
} from "../../domain/dashboardConfig";
import { DashboardCategoryList } from "../components/DashboardCategoryList";
import { DashboardGoldVaultCard } from "../components/DashboardGoldVaultCard";
import { DashboardHeroHeader } from "../components/DashboardHeroHeader";
import { DashboardHighlightCard } from "../components/DashboardHighlightCard";
import { DashboardInsightCard } from "../components/DashboardInsightCard";
import { DashboardWalletCard } from "../components/DashboardWalletCard";

export function DashboardScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const isTablet = width >= 768;

  const summary = MOCK_DASHBOARD_SUMMARY;

  const handleOpenTransactions = () => {
    router.push("/(tabs)/transactions");
  };

  const handleOpenGoals = () => {
    router.push("/(tabs)/goals");
  };

  const handleOpenSettings = () => {
    router.push("/settings");
  };

  const handlePressPocket = (pocket: DashboardActivePocket) => {
    if (pocket.id === "gold-goal") {
      router.push("/(tabs)/gold-vault");
      return;
    }
    router.push("/(tabs)/goals");
  };

  return (
    <View className="flex-1 bg-background">
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentInsetAdjustmentBehavior="never"
        contentContainerStyle={{
          paddingBottom: Math.max(insets.bottom, 14) + FLOATING_TAB_BAR_OFFSET,
        }}
        className="flex-1"
      >
        <DashboardHeroHeader
          userName={summary.userName}
          userInitial={summary.userInitial}
          personaBadgeKey={summary.personaBadgeKey}
          monthlyRemainingBudget={summary.monthlyRemainingBudget}
          monthlySpentAmount={summary.monthlySpentAmount}
          onPressSettings={handleOpenSettings}
        />

        {isTablet ? (
          <View className="mx-auto -mt-16 w-full max-w-5xl flex-row items-start gap-6 px-8">
            <View className="flex-1 gap-4">
              <DashboardHighlightCard
                budget={summary.highlightBudget}
                onPress={handleOpenTransactions}
                className="w-full"
              />

              <DashboardGoldVaultCard
                grams={1.45}
                estimatedValue={1850000}
                targetGrams={2}
                onPress={() => router.push("/(tabs)/gold-vault")}
                className="w-full"
              />

              <DashboardWalletCard className="w-full" />
            </View>

            <View className="flex-[1.2] gap-4">
              <DashboardCategoryList
                categories={summary.activePockets}
                onPressSeeAll={handleOpenGoals}
                onPressCategory={handlePressPocket}
                showSectionHeader={false}
                className="w-full gap-3"
              />

              <DashboardInsightCard
                title="Guardrail Artha"
                message="Pengeluaran impulsif minggu ini masih terkendali. Pertahankan ritme belanja kamu!"
                className="w-full"
              />
            </View>
          </View>
        ) : (
          <>
            <DashboardHighlightCard
              budget={summary.highlightBudget}
              onPress={handleOpenTransactions}
            />

            <DashboardCategoryList
              categories={summary.activePockets}
              onPressSeeAll={handleOpenGoals}
              onPressCategory={handlePressPocket}
            />

            <DashboardGoldVaultCard
              grams={1.45}
              estimatedValue={1850000}
              targetGrams={2}
              onPress={() => router.push("/(tabs)/gold-vault")}
            />

            <DashboardWalletCard />

            <DashboardInsightCard
              title="Guardrail Artha"
              message="Pengeluaran impulsif minggu ini masih terkendali. Pertahankan ritme belanja kamu!"
            />
          </>
        )}
      </ScrollView>
    </View>
  );
}
