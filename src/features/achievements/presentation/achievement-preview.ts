interface AchievementPreviewItem {
  id: string;
  earned: boolean;
}

export const ACHIEVEMENT_PREVIEW = [
  { id: "first_budget", earned: true },
  { id: "first_transaction", earned: true },
  { id: "first_goal", earned: false },
  { id: "weekly_habit", earned: false },
  { id: "goal_reached", earned: false },
  { id: "next_budget", earned: false },
] as const satisfies readonly AchievementPreviewItem[];

export type AchievementId = (typeof ACHIEVEMENT_PREVIEW)[number]["id"];

export const ACHIEVEMENT_PREVIEW_SUMMARY = {
  count: ACHIEVEMENT_PREVIEW.filter((item) => item.earned).length,
  total: ACHIEVEMENT_PREVIEW.length,
};
