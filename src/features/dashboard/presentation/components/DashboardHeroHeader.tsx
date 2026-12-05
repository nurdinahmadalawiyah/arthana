import React from "react";
import { Pressable, Text, View } from "react-native";
import { useThemeColor } from "heroui-native/hooks";
import { useTranslation } from "react-i18next";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ArthanaIcon } from "@/shared/components/icons";
import { formatRupiahDisplay } from "../../domain/dashboardConfig";

export interface DashboardHeroHeaderProps {
  userName: string;
  userInitial: string;
  personaBadgeKey: string;
  monthlyRemainingBudget: number;
  monthlySpentAmount: number;
  onPressProfileBadge?: () => void;
  onPressNotifications?: () => void;
  onPressSettings?: () => void;
}

export function DashboardHeroHeader({
  userName,
  userInitial,
  personaBadgeKey,
  monthlyRemainingBudget,
  monthlySpentAmount,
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
      className="w-full rounded-b-[28px] bg-accent px-5 pb-20 md:px-8 md:pb-24"
    >
      <View className="mx-auto w-full max-w-2xl gap-5 md:max-w-5xl">
        <View className="flex-row items-center justify-between gap-3">
          <Pressable
            onPress={onPressProfileBadge}
            accessibilityRole="button"
            accessibilityLabel={t("dashboard.actions.profile_badge_a11y")}
            className="flex-1 flex-row items-center gap-3 active:opacity-80"
          >
            <View className="h-10 w-10 items-center justify-center rounded-full border border-accent-foreground/20 bg-accent-foreground/15">
              <Text className="text-[15px] font-bold text-accent-foreground">{userInitial}</Text>
            </View>
            <View className="flex-1 gap-0.5">
              <View className="flex-row items-center gap-1.5">
                <Text className="text-[12px] font-medium leading-4 text-accent-foreground/80">
                  {t("dashboard.greeting")}
                </Text>
                <Text className="text-[13px] font-bold leading-4 text-accent-foreground">
                  {userName}
                </Text>
              </View>
              <View className="flex-row items-center gap-1 self-start rounded-full bg-accent-foreground/15 px-2.5 py-0.5">
                <ArthanaIcon name="badge" size={12} color={accentForeground} />
                <Text
                  numberOfLines={1}
                  className="text-[11px] font-semibold text-accent-foreground"
                >
                  {t(personaBadgeKey)}
                </Text>
              </View>
            </View>
          </Pressable>

          <Pressable
            onPress={onPressNotifications}
            accessibilityRole="button"
            accessibilityLabel={t("dashboard.actions.notifications_a11y")}
            className="h-10 w-10 items-center justify-center rounded-full border border-accent-foreground/20 bg-accent-foreground/15 active:opacity-75"
          >
            <ArthanaIcon name="bell" size={20} color={accentForeground} />
          </Pressable>

          <Pressable
            onPress={onPressSettings}
            accessibilityRole="button"
            accessibilityLabel={t("dashboard.actions.settings_a11y")}
            className="h-10 w-10 items-center justify-center rounded-full border border-accent-foreground/20 bg-accent-foreground/15 active:opacity-75"
          >
            <ArthanaIcon name="settings" size={20} color={accentForeground} />
          </Pressable>
        </View>

        <View className="gap-2 md:flex-row md:items-end md:justify-between md:gap-4">
          <View className="gap-1">
            <Text className="text-[13px] font-medium text-accent-foreground/80">
              {t("dashboard.total_balance_label")}
            </Text>
            <Text
              numberOfLines={1}
              adjustsFontSizeToFit
              style={{ fontVariant: ["tabular-nums"] }}
              className="text-[32px] font-extrabold tracking-tight text-accent-foreground md:text-[36px]"
            >
              {formatRupiahDisplay(monthlyRemainingBudget, currencyPrefix)}
            </Text>
          </View>

          <View className="flex-row items-center gap-1.5 self-start rounded-full border border-accent-foreground/15 bg-accent-foreground/15 px-3 py-1 md:self-auto md:px-3.5 md:py-1.5">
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
  );
}
