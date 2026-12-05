import React from "react";
import { ScrollView, View } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { FLOATING_TAB_BAR_OFFSET } from "@/shared/components/layout";
import {
  MOCK_DASHBOARD_SUMMARY,
  type DashboardActivePocket,
} from "../../domain/dashboardConfig";
import { DashboardHeroHeader } from "../components/DashboardHeroHeader";
import { DashboardHighlightCard } from "../components/DashboardHighlightCard";
import { DashboardPocketList } from "../components/DashboardPocketList";

export function DashboardScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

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

        <DashboardHighlightCard
          budget={summary.highlightBudget}
          onPress={handleOpenTransactions}
        />

        <DashboardPocketList
          pockets={summary.activePockets}
          onPressSeeAll={handleOpenGoals}
          onPressPocket={handlePressPocket}
        />
      </ScrollView>
    </View>
  );
}
