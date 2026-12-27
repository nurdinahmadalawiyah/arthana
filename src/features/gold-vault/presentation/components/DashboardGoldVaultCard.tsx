import { ArthanaIconBox } from "@/shared/components/ui/ArthanaIconBox";
import { ArthanaPressableSurface } from "@/shared/components/ui/ArthanaPressableSurface";
import { ArthanaProgressTrack, ArthanaCard } from "@/shared/components/ui";
import React from "react";
import { Text, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useThemeColor } from "heroui-native/hooks";
import { useTranslation } from "react-i18next";
import { formatRupiahDisplay } from "@/core/utils/currency";
import { ArthanaIcon } from "@/shared/components/icons";

export interface DashboardGoldVaultCardProps {
  onPress?: () => void;
  className?: string;
}

export function DashboardGoldVaultCard({ onPress, className }: DashboardGoldVaultCardProps) {
  const { t } = useTranslation();
  const mutedColor = useThemeColor("muted");
  // Demonstration data only, never read as a balance or valuation of the local profile.
  const { grams, estimatedValue, targetGrams } = {
    grams: 1.45,
    estimatedValue: 1850000,
    targetGrams: 2,
  };
  const progressPercent = Math.min(100, Math.max(0, Math.round((grams / targetGrams) * 100)));

  return (
    <Animated.View
      entering={FadeInDown.duration(300).delay(180)}
      className={className ?? "mx-auto mt-4 w-full max-w-2xl px-5"}
    >
      <ArthanaPressableSurface onPress={onPress} className="active:opacity-95">
        <ArthanaCard className="w-full p-4 tablet:p-5">
          <ArthanaCard.Body className="gap-3">
            <View className="flex-row items-center justify-between gap-3">
              <View className="min-w-0 flex-1 flex-row items-center gap-2.5">
                <ArthanaIconBox name="gold" tone="accent" boxSize={36} size={18} />
                <View className="min-w-0 flex-1">
                  <Text className="text-[14px] font-bold text-foreground">
                    {t("dashboard.gold.title")}
                    {" · "}
                    {t("dashboard.gold.preview_label")}
                  </Text>
                  <Text className="text-[12px] text-muted">
                    {t("dashboard.gold.preview_grams", {
                      grams: grams.toFixed(2),
                      target: targetGrams,
                    })}
                  </Text>
                </View>
              </View>

              <View className="shrink-0 flex-row items-center gap-1">
                <Text
                  style={{ fontVariant: ["tabular-nums"] }}
                  className="text-[15px] font-extrabold text-foreground"
                >
                  {formatRupiahDisplay(estimatedValue, t("dashboard.currency_prefix"))}
                </Text>
                <ArthanaIcon name="chevronRight" size={16} color={mutedColor} />
              </View>
            </View>

            <View className="flex-row items-center gap-2.5">
              <ArthanaProgressTrack value={progressPercent} className="flex-1" />
              <Text className="text-[12px] font-semibold text-muted">{progressPercent}%</Text>
            </View>
          </ArthanaCard.Body>
        </ArthanaCard>
      </ArthanaPressableSurface>
    </Animated.View>
  );
}
