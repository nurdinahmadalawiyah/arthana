import React from "react";
import { Pressable, Text, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { Card } from "heroui-native/card";
import { useThemeColor } from "heroui-native/hooks";
import { useTranslation } from "react-i18next";
import { formatRupiahDisplay } from "@/core/utils/currency";
import { ArthanaIcon } from "@/shared/components/icons";

export interface DashboardGoldVaultCardProps {
  grams: number;
  estimatedValue: number;
  targetGrams: number;
  onPress?: () => void;
  className?: string;
}

export function DashboardGoldVaultCard({
  grams,
  estimatedValue,
  targetGrams,
  onPress,
  className,
}: DashboardGoldVaultCardProps) {
  const { t } = useTranslation();
  const [accentColor, mutedColor] = useThemeColor(["accent", "muted"]);
  const progressPercent = Math.min(100, Math.max(0, Math.round((grams / targetGrams) * 100)));

  return (
    <Animated.View
      entering={FadeInDown.duration(300).delay(180)}
      className={className ?? "mx-auto mt-4 w-full max-w-2xl px-5"}
    >
      <Pressable onPress={onPress} className="active:opacity-95">
        <Card
          variant="default"
          className="w-full rounded-3xl border border-border bg-surface p-4 tablet:p-5"
        >
          <Card.Body className="gap-3">
            <View className="flex-row items-center justify-between gap-3">
              <View className="min-w-0 flex-1 flex-row items-center gap-2.5">
                <View className="h-9 w-9 items-center justify-center rounded-2xl bg-accent-soft">
                  <ArthanaIcon name="gold" size={18} color={accentColor} />
                </View>
                <View className="min-w-0 flex-1">
                  <Text className="text-[14px] font-bold text-foreground">
                    {t("dashboard.gold.title")}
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
              <View className="h-1.5 flex-1 overflow-hidden rounded-full bg-default">
                <View
                  style={{ width: `${progressPercent}%` }}
                  className="h-full rounded-full bg-accent"
                />
              </View>
              <Text className="text-[12px] font-semibold text-muted">{progressPercent}%</Text>
            </View>
          </Card.Body>
        </Card>
      </Pressable>
    </Animated.View>
  );
}
