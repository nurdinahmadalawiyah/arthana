import React from "react";
import { Pressable, Text, View } from "react-native";

export interface ArthanaSectionHeaderProps {
  title: string;
  actionLabel?: string;
  onPressAction?: () => void;
  className?: string;
}

export function ArthanaSectionHeader({
  title,
  actionLabel,
  onPressAction,
  className = "",
}: ArthanaSectionHeaderProps) {
  return (
    <View className={`flex-row items-center justify-between ${className}`}>
      <Text className="text-[18px] font-bold tracking-tight text-foreground">
        {title}
      </Text>

      {actionLabel && onPressAction ? (
        <Pressable
          onPress={onPressAction}
          accessibilityRole="button"
          className="py-1 pl-2 active:opacity-70"
        >
          <Text className="text-[14px] font-semibold text-accent">{actionLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}
