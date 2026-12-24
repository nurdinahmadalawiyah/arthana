import React from "react";
import { Pressable, Text, View } from "react-native";
import { useThemeColor } from "heroui-native/hooks";
import { useTranslation } from "react-i18next";
import { useNotificationPreviewStore } from "@/features/notifications/presentation/store/notification-preview-store";
import { ArthanaIcon } from "@/shared/components/icons";
import { ArthanaAvatar } from "@/shared/components/ui/ArthanaAvatar";
import { ArthanaHeaderIconButton } from "@/shared/components/ui/ArthanaHeaderIconButton";

export interface DashboardTopBarProps {
  userName: string;
  userInitial: string;
  photoUrl: string | null;
  personaBadgeKey: string;
  onPressProfileBadge?: () => void;
  onPressNotifications?: () => void;
  onPressSettings?: () => void;
}

export function DashboardTopBar({
  userName,
  userInitial,
  photoUrl,
  personaBadgeKey,
  onPressProfileBadge,
  onPressNotifications,
  onPressSettings,
}: DashboardTopBarProps) {
  const { t } = useTranslation();
  const accentForeground = useThemeColor("accent-foreground");
  const unreadCount = useNotificationPreviewStore((state) => state.unreadIds.length);

  return (
    <View className="flex-row items-center justify-between gap-3">
      <Pressable
        onPress={onPressProfileBadge}
        accessibilityRole="button"
        accessibilityLabel={t("dashboard.actions.profile_badge_a11y")}
        className="flex-1 flex-row items-center gap-3 active:opacity-80"
      >
        <ArthanaAvatar
          photoUrl={photoUrl}
          className="size-10 border-accent-foreground/20 bg-accent-foreground/15"
        >
          <Text className="text-[15px] font-bold text-accent-foreground">{userInitial}</Text>
        </ArthanaAvatar>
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
            <Text numberOfLines={1} className="text-[11px] font-semibold text-accent-foreground">
              {t(personaBadgeKey)}
            </Text>
          </View>
        </View>
      </Pressable>

      <View className="relative">
        <ArthanaHeaderIconButton
          icon="bell"
          onPress={onPressNotifications}
          accessibilityLabel={
            unreadCount > 0
              ? t("notifications.open_unread_a11y", { count: unreadCount })
              : t("dashboard.actions.notifications_a11y")
          }
        />
        {unreadCount > 0 && (
          <View
            pointerEvents="none"
            className="absolute -right-0.5 -top-0.5 size-3 rounded-full border-2 border-accent bg-danger"
          />
        )}
      </View>

      <ArthanaHeaderIconButton
        icon="settings"
        onPress={onPressSettings}
        accessibilityLabel={t("dashboard.actions.settings_a11y")}
      />
    </View>
  );
}
