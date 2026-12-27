import { ProfileIdentity } from "@/features/profile/presentation/components/ProfileIdentity";
import { ArthanaSurface } from "@/shared/components/ui";
import { ArthanaCatMascot, profilePose } from "@/shared/components/ui/ArthanaCatMascot";
import type { BudgetingPersonaId } from "@/shared/types/budgeting-persona";
import React from "react";
import { useThemeColor } from "heroui-native/hooks";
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
    <ArthanaSurface className="p-0">
      <ProfileIdentity
        photoUrl={photoUrl}
        fallback={
          <ArthanaCatMascot personaId={personaId} pose={profilePose[personaId]} size={54} />
        }
        title={userName}
        subtitle={subtitle}
        truncateTitle
        accessibilityLabel={accessibilityLabel}
        onPress={onPress}
        className="rounded-3xl p-4 px-4 py-4 active:opacity-75"
        trailing={<ArthanaIcon name="chevronRight" size={20} color={accentColor} />}
      />
    </ArthanaSurface>
  );
}
