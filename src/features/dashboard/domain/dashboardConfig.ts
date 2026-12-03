import type { ComponentProps } from "react";
import type { Ionicons } from "@expo/vector-icons";

export type DashboardPocketIconName = ComponentProps<typeof Ionicons>["name"];

export interface DashboardHighlightBudget {
  id: string;
  pocketNameKey: string;
  remainingAmount: number;
  progressPercent: number;
  dailyLimitAmount: number;
  weeklyLimitAmount: number;
  impulsiveThisWeekAmount: number;
  impulsiveCount: number;
}

export interface DashboardWeeklyInsight {
  topCategoryKey: string;
  messageKey: string;
  impulsiveCount: number;
  weeklySpendAmount: number;
}

export interface DashboardActivePocket {
  id: string;
  nameKey: string;
  categoryKey: string;
  iconName: DashboardPocketIconName;
  amount: number;
  progressPercent: number;
  metaKey?: string;
  isHighlighted?: boolean;
}

export interface DashboardSummary {
  userName: string;
  userInitial: string;
  personaBadgeKey: string;
  monthlyRemainingBudget: number;
  monthlySpentAmount: number;
  highlightBudget: DashboardHighlightBudget;
  weeklyInsight: DashboardWeeklyInsight;
  activePockets: readonly DashboardActivePocket[];
}

export const MOCK_DASHBOARD_SUMMARY: DashboardSummary = {
  userName: "Raka",
  userInitial: "R",
  personaBadgeKey: "quiz.reveal.personas.rule_50_30_20.name",
  monthlyRemainingBudget: 5_650_000,
  monthlySpentAmount: 2_350_000,
  highlightBudget: {
    id: "monthly-budget",
    pocketNameKey: "dashboard.highlight.monthly_budget_left",
    remainingAmount: 5_650_000,
    progressPercent: 71,
    dailyLimitAmount: 188_000,
    weeklyLimitAmount: 1_316_000,
    impulsiveThisWeekAmount: 420_000,
    impulsiveCount: 3,
  },
  weeklyInsight: {
    topCategoryKey: "dashboard.insight.top_category_sample",
    messageKey: "dashboard.insight.message_sample",
    impulsiveCount: 3,
    weeklySpendAmount: 650_000,
  },
  activePockets: [
    {
      id: "bri-needs",
      nameKey: "dashboard.pockets.sources.bri",
      categoryKey: "dashboard.pockets.categories.needs",
      iconName: "business-outline",
      amount: 2_800_000,
      progressPercent: 70,
      isHighlighted: true,
    },
    {
      id: "gopay-lifestyle",
      nameKey: "dashboard.pockets.sources.gopay",
      categoryKey: "dashboard.pockets.categories.lifestyle",
      iconName: "wallet-outline",
      amount: 1_250_000,
      progressPercent: 52,
    },
    {
      id: "bibit-saving",
      nameKey: "dashboard.pockets.sources.bibit",
      categoryKey: "dashboard.pockets.categories.saving",
      iconName: "trending-up-outline",
      amount: 1_600_000,
      progressPercent: 80,
    },
  ],
};

export function formatRupiahDisplay(amount: number, prefix = "Rp"): string {
  if (!Number.isFinite(amount)) {
    return `${prefix} 0`;
  }
  const absFormatted = Math.floor(Math.abs(amount))
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return amount < 0 ? `-${prefix} ${absFormatted}` : `${prefix} ${absFormatted}`;
}
