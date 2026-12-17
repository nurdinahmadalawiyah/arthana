import type { ArthanaIconName } from "@/shared/components/icons";

interface AchievementPreviewItem {
  id: string;
  icon: ArthanaIconName;
  earned: boolean;
}

export const ACHIEVEMENT_PREVIEW = [
  { id: "first_budget", icon: "pieChart", earned: true },
  { id: "first_transaction", icon: "transactionsOutline", earned: true },
  { id: "first_goal", icon: "goalsOutline", earned: false },
  { id: "weekly_habit", icon: "calendar", earned: false },
  { id: "goal_reached", icon: "trophy", earned: false },
  { id: "next_budget", icon: "wallet", earned: false },
] as const satisfies readonly AchievementPreviewItem[];

export const ACHIEVEMENT_PREVIEW_SUMMARY = {
  count: ACHIEVEMENT_PREVIEW.filter((item) => item.earned).length,
  total: ACHIEVEMENT_PREVIEW.length,
};
