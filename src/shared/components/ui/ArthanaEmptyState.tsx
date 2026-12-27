import { useThemeColor } from "heroui-native/hooks";
import { ArthanaIcon, type ArthanaIconName } from "../icons/ArthanaIcon";
import { twMerge } from "tailwind-merge";
import type { TextProps } from "react-native";
import { Text, View } from "react-native";
import { ArthanaCard } from "./ArthanaCard";
import { useResponsive } from "@/shared/hooks/useResponsive";
import { ArthanaCatMascot } from "./ArthanaCatMascot";

export interface ArthanaEmptyStateProps {
  title: string;
  description?: string;
  compact?: boolean;
  variant?: "mascot" | "icon" | "inline";
  icon?: ArthanaIconName;
  className?: string;
  accessibilityLiveRegion?: TextProps["accessibilityLiveRegion"];
}

export function ArthanaEmptyState({
  title,
  description,
  compact = false,
  variant = "mascot",
  icon = "goalsOutline",
  className,
  accessibilityLiveRegion,
}: ArthanaEmptyStateProps) {
  const { isTabletLayout } = useResponsive();
  const accent = useThemeColor("accent");
  if (variant === "inline") {
    return (
      <Text
        accessibilityLiveRegion={accessibilityLiveRegion}
        className={twMerge("text-center text-sm text-muted", className)}
      >
        {title}
      </Text>
    );
  }
  if (variant === "icon") {
    return (
      <ArthanaCard className={twMerge("px-5 py-6", className)}>
        <ArthanaCard.Body className="items-center gap-2">
          <ArthanaIcon name={icon} size={27} color={accent} />
          <Text
            accessibilityRole="header"
            className="text-center text-base font-bold text-foreground"
          >
            {title}
          </Text>
          {description && (
            <Text className="text-center text-sm leading-5 text-muted">{description}</Text>
          )}
        </ArthanaCard.Body>
      </ArthanaCard>
    );
  }
  const useTabletSizing = isTabletLayout && !compact;

  return (
    <ArthanaCard className="w-full p-0">
      <ArthanaCard.Body
        className={`items-center gap-2 ${useTabletSizing ? "px-6 py-8" : "px-5 py-6"}`}
      >
        <ArthanaCatMascot pose="pose_12_belum_ada_data" size={useTabletSizing ? 152 : 112} />
        <View className="w-full max-w-sm items-center gap-1.5">
          <Text
            accessibilityRole="header"
            className={`text-center font-bold text-foreground ${useTabletSizing ? "text-lg" : "text-base"}`}
          >
            {title}
          </Text>
          {description && (
            <Text className="text-center text-sm leading-5 text-muted">{description}</Text>
          )}
        </View>
      </ArthanaCard.Body>
    </ArthanaCard>
  );
}
