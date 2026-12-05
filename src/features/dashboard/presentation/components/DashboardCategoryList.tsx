import React from "react";
import { Text, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useTranslation } from "react-i18next";
import { formatRupiahDisplay } from "@/core/utils/currency";
import {
  ArthanaGroupedCard,
  ArthanaIconBox,
  ArthanaSectionHeader,
} from "@/shared/components/ui";
import type { DashboardActivePocket } from "../../domain/dashboardConfig";

export interface DashboardCategoryListProps {
  categories: readonly DashboardActivePocket[];
  onPressSeeAll?: () => void;
  onPressCategory?: (category: DashboardActivePocket) => void;
  className?: string;
  showSectionHeader?: boolean;
}

export function DashboardCategoryList({
  categories,
  onPressSeeAll,
  onPressCategory,
  className,
  showSectionHeader = true,
}: DashboardCategoryListProps) {
  const { t } = useTranslation();
  const currencyPrefix = t("dashboard.currency_prefix");

  return (
    <Animated.View
      entering={FadeInDown.duration(300).delay(140)}
      className={className ?? "mx-auto mt-5 w-full max-w-2xl gap-3 px-5"}
    >
      {showSectionHeader ? (
        <ArthanaSectionHeader
          title={t("dashboard.active_pockets.title")}
          actionLabel={t("dashboard.active_pockets.see_all")}
          onPressAction={onPressSeeAll}
        />
      ) : null}

      <ArthanaGroupedCard>
        {categories.map((category, index) => {
          const isLast = index === categories.length - 1;
          const progressWidth = `${Math.max(6, Math.min(100, category.progressPercent))}%` as const;
          const metaText = category.metaKey
            ? t(category.metaKey)
            : `${Math.round(category.progressPercent)}%`;

          return (
            <React.Fragment key={category.id}>
              <ArthanaGroupedCard.Row onPress={() => onPressCategory?.(category)}>
                <ArthanaIconBox name={category.iconName} tone="neutral" />

                <View className="flex-1 gap-2">
                  <View className="flex-row items-center justify-between gap-2">
                    <Text
                      numberOfLines={1}
                      className="flex-1 text-[15px] font-semibold text-foreground"
                    >
                      {t(category.nameKey)}
                    </Text>
                    <Text
                      style={{ fontVariant: ["tabular-nums"] }}
                      className="text-[15px] font-bold text-foreground"
                    >
                      {formatRupiahDisplay(category.amount, currencyPrefix)}
                    </Text>
                  </View>

                  <View className="flex-row items-center gap-2.5">
                    <View className="h-1.5 flex-1 overflow-hidden rounded-full bg-default">
                      <View
                        style={{ width: progressWidth }}
                        className="h-full rounded-full bg-accent"
                      />
                    </View>

                    <Text className="text-[12px] font-medium text-muted">{metaText}</Text>
                  </View>
                </View>
              </ArthanaGroupedCard.Row>

              {!isLast ? <ArthanaGroupedCard.Divider /> : null}
            </React.Fragment>
          );
        })}
      </ArthanaGroupedCard>
    </Animated.View>
  );
}
