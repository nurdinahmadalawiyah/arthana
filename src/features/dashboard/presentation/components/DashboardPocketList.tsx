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

export interface DashboardPocketListProps {
  pockets: readonly DashboardActivePocket[];
  onPressSeeAll?: () => void;
  onPressPocket?: (pocket: DashboardActivePocket) => void;
  className?: string;
  showSectionHeader?: boolean;
}

export function DashboardPocketList({
  pockets,
  onPressSeeAll,
  onPressPocket,
  className,
  showSectionHeader = true,
}: DashboardPocketListProps) {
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
        {pockets.map((pocket, index) => {
          const isLast = index === pockets.length - 1;
          const progressWidth = `${Math.max(6, Math.min(100, pocket.progressPercent))}%` as const;
          const metaText = pocket.metaKey
            ? t(pocket.metaKey)
            : `${Math.round(pocket.progressPercent)}%`;

          return (
            <React.Fragment key={pocket.id}>
              <ArthanaGroupedCard.Row onPress={() => onPressPocket?.(pocket)}>
                <ArthanaIconBox
                  name={pocket.iconName}
                  tone={"neutral"}
                />

                <View className="flex-1 gap-2">
                  <View className="flex-row items-center justify-between gap-2">
                    <Text
                      numberOfLines={1}
                      className="flex-1 text-[15px] font-semibold text-foreground"
                    >
                      {t(pocket.nameKey)}
                    </Text>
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
              </ArthanaGroupedCard.Row>

              {!isLast ? <ArthanaGroupedCard.Divider /> : null}
            </React.Fragment>
          );
        })}
      </ArthanaGroupedCard>
    </Animated.View>
  );
}
