import React from "react";
import { Text, View } from "react-native";
import { useThemeColor } from "heroui-native/hooks";
import { useTranslation } from "react-i18next";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ArthanaIcon } from "@/shared/components/icons";
import { formatRupiahDisplay } from "../../domain/dashboardConfig";
import { DashboardTopBar } from "./DashboardTopBar";

export interface DashboardHeroHeaderProps {
  userName: string;
  userInitial: string;
  photoUrl: string | null;
  personaBadgeKey: string;
  monthlyRemainingBudget: number;
  monthlySpentAmount: number;
  contentInsetLeft?: number;
  onPressProfileBadge?: () => void;
  onPressNotifications?: () => void;
  onPressSettings?: () => void;
}

export function DashboardHeroHeader({
  userName,
  userInitial,
  photoUrl,
  personaBadgeKey,
  monthlyRemainingBudget,
  monthlySpentAmount,
  contentInsetLeft,
  onPressProfileBadge,
  onPressNotifications,
  onPressSettings,
}: DashboardHeroHeaderProps) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const accentForeground = useThemeColor("accent-foreground");
  const currencyPrefix = t("dashboard.currency_prefix");

  return (
    <View
      style={{ paddingTop: insets.top + 14 }}
      className="w-full rounded-b-[28px] bg-accent px-5 pb-20 tablet:px-8 tablet:pb-24"
    >
      <View
        style={contentInsetLeft ? { marginLeft: contentInsetLeft } : undefined}
        className="items-center"
      >
        <View className="w-full max-w-2xl gap-5 tablet:max-w-5xl">
          <DashboardTopBar
            userName={userName}
            userInitial={userInitial}
            photoUrl={photoUrl}
            personaBadgeKey={personaBadgeKey}
            onPressProfileBadge={onPressProfileBadge}
            onPressNotifications={onPressNotifications}
            onPressSettings={onPressSettings}
          />

          <View className="gap-2 tablet:flex-row tablet:items-end tablet:justify-between tablet:gap-4">
            <View className="gap-1">
              <Text className="text-[13px] font-medium text-accent-foreground/80">
                {t("dashboard.total_balance_label")}
              </Text>
              <Text
                numberOfLines={1}
                adjustsFontSizeToFit
                style={{ fontVariant: ["tabular-nums"] }}
                className="text-[32px] font-extrabold tracking-tight text-accent-foreground tablet:text-[36px]"
              >
                {formatRupiahDisplay(monthlyRemainingBudget, currencyPrefix)}
              </Text>
            </View>

            <View className="flex-row items-center gap-1.5 self-start rounded-full border border-accent-foreground/15 bg-accent-foreground/15 px-3 py-1 tablet:self-auto tablet:px-3.5 tablet:py-1.5">
              <ArthanaIcon name="transactionsOutline" size={13} color={accentForeground} />
              <Text className="text-[12px] font-medium text-accent-foreground/85">
                {t("dashboard.monthly_spent_label")}
              </Text>
              <Text
                style={{ fontVariant: ["tabular-nums"] }}
                className="text-[12px] font-bold text-accent-foreground"
              >
                {formatRupiahDisplay(monthlySpentAmount, currencyPrefix)}
              </Text>
            </View>
          </View>
        </View>
      </View>
    </View>
  );
}
