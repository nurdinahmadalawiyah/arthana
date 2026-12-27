import { ArthanaSpinner } from "./ArthanaSpinner";
import { Text, View } from "react-native";
import { useTranslation } from "react-i18next";
import { useResponsive } from "@/shared/hooks/useResponsive";
import { ArthanaCatMascot } from "./ArthanaCatMascot";

export interface ArthanaLoadingScreenProps {
  accessibilityLabel?: string;
}

export function ArthanaLoadingScreen({ accessibilityLabel }: ArthanaLoadingScreenProps) {
  const { t } = useTranslation();
  const { isTabletLayout } = useResponsive();

  return (
    <View className="flex-1 items-center justify-center gap-4 bg-background">
      <ArthanaCatMascot pose="pose_11_tunggu_sebentar" size={isTabletLayout ? 208 : 176} />
      <View className="items-center gap-2">
        <ArthanaSpinner size="lg" accessibilityLabel={accessibilityLabel ?? t("loading.a11y")} />
        <Text aria-hidden className="text-center text-sm text-muted">
          {t("loading.message")}
        </Text>
      </View>
    </View>
  );
}
