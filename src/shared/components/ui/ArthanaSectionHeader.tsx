import React from "react";
import { Text, View } from "react-native";

import { ArthanaLinkButton } from "./ArthanaLinkButton";
import { arthanaTypography } from "./ArthanaTypography";

export interface ArthanaSectionHeaderProps {
  title: string;
  actionLabel?: string;
  onPressAction?: () => void;
  className?: string;
  variant?: "default" | "compact";
}

export function ArthanaSectionHeader({
  title,
  actionLabel,
  onPressAction,
  className = "",
  variant = "default",
}: ArthanaSectionHeaderProps) {
  if (variant === "compact" && !actionLabel && !className) {
    return <Text className={arthanaTypography.compactSectionTitle}>{title}</Text>;
  }

  return (
    <View className={`flex-row items-center justify-between ${className}`}>
      <Text
        className={
          variant === "compact"
            ? arthanaTypography.compactSectionTitle
            : arthanaTypography.sectionTitle
        }
      >
        {title}
      </Text>

      {actionLabel && onPressAction ? (
        <ArthanaLinkButton
          onPress={onPressAction}
          accessibilityRole="button"
          className="h-auto py-1 pl-2 pr-0 active:opacity-70"
        >
          <Text className="text-[14px] font-semibold text-accent">{actionLabel}</Text>
        </ArthanaLinkButton>
      ) : null}
    </View>
  );
}
