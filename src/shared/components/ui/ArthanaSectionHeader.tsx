import React from "react";
import { Text, View } from "react-native";

import { ArthanaLinkButton } from "./ArthanaLinkButton";
import { arthanaTypography } from "./ArthanaTypography";

export interface ArthanaSectionHeaderProps {
  title: string;
  actionLabel?: string;
  onPressAction?: () => void;
  className?: string;
  variant?: "default" | "compact" | "group" | "field";
}

export function ArthanaSectionHeader({
  title,
  actionLabel,
  onPressAction,
  className = "",
  variant = "default",
}: ArthanaSectionHeaderProps) {
  const titleClassName = {
    default: arthanaTypography.sectionTitle,
    compact: arthanaTypography.compactSectionTitle,
    group: arthanaTypography.groupTitle,
    field: arthanaTypography.fieldSectionTitle,
  }[variant];
  if (variant !== "default" && !actionLabel && !className) {
    return (
      <Text accessibilityRole="header" className={titleClassName}>
        {title}
      </Text>
    );
  }

  return (
    <View className={`flex-row items-center justify-between ${className}`}>
      <Text accessibilityRole="header" className={titleClassName}>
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
