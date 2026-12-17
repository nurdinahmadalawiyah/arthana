import { View } from "react-native";
import { Image } from "expo-image";
import { useThemeColor } from "heroui-native/hooks";
import { ArthanaIcon } from "@/shared/components/icons";
import type { AchievementId } from "../achievement-preview";

const BADGE_ASSETS = {
  first_budget: require("@/assets/achievements/first-budget.png"),
  first_transaction: require("@/assets/achievements/first-transaction.png"),
  first_goal: require("@/assets/achievements/first-goal.png"),
  weekly_habit: require("@/assets/achievements/weekly-habit.png"),
  goal_reached: require("@/assets/achievements/goal-reached.png"),
  next_budget: require("@/assets/achievements/next-budget.png"),
} satisfies Record<AchievementId, number>;

interface AchievementBadgeProps {
  id: AchievementId;
  earned: boolean;
}

export function AchievementBadge({ id, earned }: AchievementBadgeProps) {
  const [accent, accentForeground, surface, muted] = useThemeColor([
    "accent",
    "accent-foreground",
    "surface",
    "muted",
  ]);

  return (
    <View
      aria-hidden
      pointerEvents="none"
      className="relative h-[110px] w-full max-w-[110px] items-center justify-center"
    >
      <Image
        source={BADGE_ASSETS[id]}
        contentFit="contain"
        style={{ width: "100%", height: 110, opacity: earned ? 1 : 0.42 }}
      />
      <View
        className="absolute bottom-1 right-0 size-7 items-center justify-center rounded-full border-2"
        style={{
          backgroundColor: earned ? accent : surface,
          borderColor: surface,
        }}
      >
        <ArthanaIcon
          name={earned ? "checkCircle" : "lockClosed"}
          size={15}
          color={earned ? accentForeground : muted}
        />
      </View>
    </View>
  );
}
