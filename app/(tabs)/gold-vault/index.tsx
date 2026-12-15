import type { JSX } from "react";
import { useTranslation } from "react-i18next";
import { ArthanaCatMascot } from "@/shared/components/ui";
import { Text, View } from "react-native";

export default function GoldVaultTab(): JSX.Element {
  const { t } = useTranslation();
  return (
    <View className="flex-1 items-center justify-center bg-background">
      <ArthanaCatMascot pose="pose_07_gold_vault" size={160} />
      <Text accessibilityRole="header" className="text-xl font-bold text-foreground">
        {t("dashboard.tabs.gold_vault")}
      </Text>
    </View>
  );
}
