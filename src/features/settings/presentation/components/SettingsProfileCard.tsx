import { ArthanaCatMascot, profilePose } from "@/shared/components/ui/ArthanaCatMascot";
import type { BudgetingPersonaId } from "@/features/quiz/domain/quizConfig";
import React from "react";
import { Pressable, Text, View } from "react-native";
import { Surface } from "heroui-native/surface";
import { useThemeColor } from "heroui-native/hooks";
import { ArthanaAvatar } from "@/shared/components/ui/ArthanaAvatar";
import { ArthanaIcon } from "@/shared/components/icons";

export interface SettingsProfileCardProps {
  userName: string;
  personaId: BudgetingPersonaId;
  photoUrl: string | null;
  subtitle: string;
  accessibilityLabel: string;
  onPress: () => void;
}

export function SettingsProfileCard({
  userName,
  personaId,
  photoUrl,
  subtitle,
  accessibilityLabel,
  onPress,
}: SettingsProfileCardProps) {
  const accentColor = useThemeColor("accent");

  return (
    <Surface className="rounded-3xl border border-border bg-surface p-0">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        onPress={onPress}
        className="flex-row items-center gap-3.5 rounded-3xl p-4 active:opacity-75"
      >
        <ArthanaAvatar photoUrl={photoUrl}>
          <ArthanaCatMascot personaId={personaId} pose={profilePose[personaId]} size={54} />
        </ArthanaAvatar>

        <View className="flex-1 gap-0.5">
          <Text numberOfLines={1} className="text-[17px] font-bold text-foreground">
            {userName}
          </Text>
          <Text className="text-[13px] leading-4 text-muted">{subtitle}</Text>
        </View>
        <ArthanaIcon name="chevronRight" size={20} color={accentColor} />
      </Pressable>
    </Surface>
  );
}
