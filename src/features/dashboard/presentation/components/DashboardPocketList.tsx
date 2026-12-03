import React from "react";
import { Pressable, Text, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { Ionicons } from "@expo/vector-icons";
import { Card } from "heroui-native/card";
import { useThemeColor } from "heroui-native/hooks";
import { useTranslation } from "react-i18next";
import {
  formatRupiahDisplay,
  type DashboardActivePocket,
} from "../../domain/dashboardConfig";

export interface DashboardPocketListProps {
  pockets: readonly DashboardActivePocket[];
  onPressSeeAll?: () => void;
  onPressPocket?: (pocket: DashboardActivePocket) => void;
}

export function DashboardPocketList({
  pockets,
  onPressSeeAll,
  onPressPocket,
}: DashboardPocketListProps) {
  const { t } = useTranslation();
  const [accentColor, foregroundColor] = useThemeColor(["accent", "foreground"]);
  const currencyPrefix = t("dashboard.currency_prefix");

  return (
    <Animated.View
      entering={FadeInDown.duration(300).delay(140)}
      className="mx-auto mt-5 w-full max-w-2xl gap-3 px-5"
    >
      <View className="flex-row items-center justify-between">
        <Text className="text-[18px] font-bold tracking-tight text-foreground">
          {t("dashboard.active_pockets.title")}
        </Text>
        <Pressable
          onPress={onPressSeeAll}
          accessibilityRole="button"
          className="py-1 pl-2 active:opacity-70"
        >
          <Text className="text-[14px] font-semibold text-accent">
            {t("dashboard.active_pockets.see_all")}
          </Text>
        </Pressable>
      </View>

      <Card
        variant="default"
        className="w-full overflow-hidden rounded-3xl border border-border bg-surface p-0"
      >
        <Card.Body className="p-0">
          {pockets.map((pocket, index) => {
            const isLast = index === pockets.length - 1;
            const progressWidth = `${Math.max(6, Math.min(100, pocket.progressPercent))}%` as const;
            const metaText = pocket.metaKey
              ? t(pocket.metaKey)
              : `${Math.round(pocket.progressPercent)}%`;

            return (
              <React.Fragment key={pocket.id}>
                <Pressable
                  onPress={() => onPressPocket?.(pocket)}
                  accessibilityRole="button"
                  className="flex-row items-center gap-3.5 px-4 py-4 active:bg-default/40"
                >
                  <View
                    className={`h-11 w-11 items-center justify-center rounded-2xl ${
                      pocket.isHighlighted ? "bg-accent-soft" : "bg-default/70"
                    }`}
                  >
                    <Ionicons
                      name={pocket.iconName}
                      size={20}
                      color={pocket.isHighlighted ? accentColor : foregroundColor}
                    />
                  </View>

                  <View className="flex-1 gap-2">
                    <View className="flex-row items-start justify-between gap-2">
                      <View className="flex-1 gap-0.5">
                        <Text
                          numberOfLines={1}
                          className="text-[15px] font-semibold text-foreground"
                        >
                          {t(pocket.nameKey)}
                        </Text>
                        <Text
                          numberOfLines={1}
                          className="text-[12px] font-medium text-muted"
                        >
                          {t(pocket.categoryKey)}
                        </Text>
                      </View>
                      <Text
                        style={{ fontVariant: ["tabular-nums"] }}
                        className="text-[15px] font-bold text-foreground"
                      >
                        {formatRupiahDisplay(pocket.amount, currencyPrefix)}
                      </Text>
                    </View>

                    <View className="flex-row items-center gap-2.5">
                      <View className="h-1.5 flex-1 overflow-hidden rounded-full bg-default">
                        <View
                          style={{ width: progressWidth }}
                          className="h-full rounded-full bg-accent"
                        />
                      </View>

                      <Text className="text-[12px] font-medium text-muted">
                        {metaText}
                      </Text>
                    </View>
                  </View>
                </Pressable>

                {!isLast ? <View className="mx-4 h-[1px] bg-border/50" /> : null}
              </React.Fragment>
            );
          })}
        </Card.Body>
      </Card>
    </Animated.View>
  );
}
