import type { JSX } from "react";
import { useTranslation } from "react-i18next";
import { ArthanaCatMascot } from "@/shared/components/ui";
import { Text, View } from "react-native";

export default function GoldVaultTab(): JSX.Element {
  const { t } = useTranslation();
  return (
    <View className="flex-1 items-center justify-center gap-2 bg-background px-6">
      <ArthanaCatMascot pose="pose_07_gold_vault" size={160} />
      <Text accessibilityRole="header" className="text-xl font-bold text-foreground">
        {t("dashboard.gold.title")}
      </Text>
      <Text className="max-w-sm text-center text-sm leading-5 text-muted">
        {t("dashboard.gold.preview_description")}
      </Text>
    </View>
  );
}
