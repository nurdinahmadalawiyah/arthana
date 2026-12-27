import type { ArthanaIconName } from "@/shared/types/icon-name";

export type DashboardPocketIconName = ArthanaIconName;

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
  iconName: DashboardPocketIconName;
  amount: number;
  progressPercent: number;
  metaKey?: string;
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

export { formatRupiahDisplay } from "@/core/utils/currency";
