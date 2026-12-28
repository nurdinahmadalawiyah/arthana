import React from "react";
import { Text, View } from "react-native";
import { useThemeColor } from "heroui-native/hooks";
import { useTranslation } from "react-i18next";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useDashboardPattern } from "@/core/theme/dashboard-pattern";
import { ArthanaIcon } from "@/shared/components/icons";
import {
  DashboardHeroPattern,
  DashboardHeroMotif,
} from "@/shared/components/ui/DashboardHeroPattern";
import { useResponsive } from "@/shared/hooks/useResponsive";
import { formatRupiahDisplay } from "../models/dashboard-model";
import { DashboardTopBar } from "./DashboardTopBar";

export interface DashboardHeroHeaderProps {
  greeting: string;
  userName: string;
  userInitial: string;
  photoUrl: string | null;
  monthlyRemainingBudget: number;
  monthlySpentAmount: number;
  contentInsetLeft?: number;
  onPressProfile?: () => void;
  onPressGreeting?: () => void;
  onPressNotifications?: () => void;
  onPressSettings?: () => void;
}

export function DashboardHeroHeader({
  greeting,
  userName,
  userInitial,
  photoUrl,
  monthlyRemainingBudget,
  monthlySpentAmount,
  contentInsetLeft,
  onPressProfile,
  onPressGreeting,
  onPressNotifications,
  onPressSettings,
}: DashboardHeroHeaderProps) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const pattern = useDashboardPattern();
  const { isTabletLayout } = useResponsive();
  const accentForeground = useThemeColor("accent-foreground");
  const currencyPrefix = t("dashboard.currency_prefix");

  const spentPill = (
    <View className="flex-row items-center gap-1.5 self-start rounded-full bg-on-primary-pill px-3 py-1 tablet:self-auto tablet:px-3.5 tablet:py-1.5">
      <ArthanaIcon name="transactionsOutline" size={13} color={accentForeground} />
      <Text className="text-[12px] font-medium text-accent-foreground">
        {t("dashboard.monthly_spent_label")}
      </Text>
      <Text
        style={{ fontVariant: ["tabular-nums"] }}
        className="text-[12px] font-bold text-accent-foreground"
      >
        {formatRupiahDisplay(monthlySpentAmount, currencyPrefix)}
      </Text>
    </View>
  );

  return (
    <View
      style={{ paddingTop: insets.top + 14 }}
      className="w-full overflow-hidden rounded-b-[28px] bg-accent px-5 pb-20 tablet:px-8 tablet:pb-24"
    >
      <DashboardHeroPattern pattern={pattern} topInset={insets.top + 24} />
      <View
        style={contentInsetLeft ? { marginLeft: contentInsetLeft } : undefined}
        className="items-center"
      >
        <View className="w-full max-w-2xl gap-5 tablet:max-w-5xl">
          <DashboardTopBar
            greeting={greeting}
            userName={userName}
            userInitial={userInitial}
            photoUrl={photoUrl}
            onPressProfile={onPressProfile}
            onPressGreeting={onPressGreeting}
            onPressNotifications={onPressNotifications}
            onPressSettings={onPressSettings}
          />

          <View className="flex-row tablet:items-end tablet:justify-between tablet:gap-4">
            <View className="min-w-0 shrink gap-2">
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

              {!isTabletLayout && spentPill}
            </View>
            <DashboardHeroMotif pattern={pattern} />
            {isTabletLayout && spentPill}
          </View>
        </View>
      </View>
    </View>
  );
}
