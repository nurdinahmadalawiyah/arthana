import { ArthanaCatMascot, profilePose } from "@/shared/components/ui/ArthanaCatMascot";
import type { BudgetingPersonaId } from "@/features/quiz/domain/quizConfig";
import React from "react";
import { Pressable, Text, View } from "react-native";
import { Surface } from "heroui-native/surface";
import { useThemeColor } from "heroui-native/hooks";
import { ArthanaIcon } from "@/shared/components/icons";

export interface SettingsProfileCardProps {
  userName: string;
  personaId: BudgetingPersonaId;
  accountSubtitle: string;
  personaBadgeLabel: string;
  editActionLabel: string;
  onPressEditMethod: () => void;
}

export function SettingsProfileCard({
  userName,
  personaId,
  accountSubtitle,
  personaBadgeLabel,
  editActionLabel,
  onPressEditMethod,
}: SettingsProfileCardProps) {
  const accentColor = useThemeColor("accent");

  return (
    <Surface className="rounded-3xl border border-border bg-surface p-4">
      <View className="flex-row items-center gap-3.5">
        <View className="h-14 w-14 items-center justify-center rounded-full border border-accent/30 bg-accent-soft">
          <ArthanaCatMascot personaId={personaId} pose={profilePose[personaId]} size={54} />
        </View>

        <View className="flex-1 gap-0.5">
          <Text numberOfLines={1} className="text-[17px] font-bold text-foreground">
            {userName}
          </Text>
          <Text numberOfLines={1} className="text-[12px] text-muted">
            {accountSubtitle}
          </Text>
        </View>
      </View>

      <View className="my-3.5 h-px w-full bg-border" />

      <View className="flex-row items-center justify-between gap-2">
        <View className="flex-1 flex-row items-center gap-1.5 rounded-full bg-accent-soft px-3 py-1.5 self-start">
          <ArthanaIcon name="badge" size={14} color={accentColor} />
          <Text numberOfLines={1} className="text-[12px] font-semibold text-accent">
            {personaBadgeLabel}
          </Text>
        </View>

        <Pressable
          onPress={onPressEditMethod}
          accessibilityRole="button"
          hitSlop={8}
          className="flex-row items-center gap-1 py-1 active:opacity-75"
        >
          <Text className="text-[12px] font-semibold text-foreground">{editActionLabel}</Text>
          <ArthanaIcon name="chevronRight" size={14} color={accentColor} />
        </Pressable>
      </View>
    </Surface>
  );
}
