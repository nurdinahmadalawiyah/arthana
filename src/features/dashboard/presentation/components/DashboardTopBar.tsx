import { ProfileIdentity } from "@/features/profile/presentation/components/ProfileIdentity";
import React, { useState } from "react";
import { Text, View } from "react-native";
import { useTranslation } from "react-i18next";
import { useNotificationPreviewStore } from "@/features/notifications/presentation/store/notification-preview-store";
import { ArthanaHeaderIconButton } from "@/shared/components/ui/ArthanaHeaderIconButton";

export interface DashboardTopBarProps {
  greeting: string;
  userName: string;
  userInitial: string;
  photoUrl: string | null;
  onPressProfile?: () => void;
  onPressNotifications?: () => void;
  onPressSettings?: () => void;
}

export function DashboardTopBar({
  greeting,
  userName,
  userInitial,
  photoUrl,
  onPressProfile,
  onPressNotifications,
  onPressSettings,
}: DashboardTopBarProps) {
  const { t } = useTranslation();
  const [profilePressed, setProfilePressed] = useState(false);
  const unreadCount = useNotificationPreviewStore((state) => state.unreadIds.length);

  return (
    <View className="flex-row items-center justify-between gap-3">
      <ProfileIdentity
        photoUrl={photoUrl}
        avatarClassName={`size-10 border-on-primary-border ${profilePressed ? "bg-on-primary-avatar-pressed" : "bg-on-primary-avatar"}`}
        fallback={
          <Text className="text-[15px] font-bold text-accent-foreground">{userInitial}</Text>
        }
        onPress={onPressProfile}
        accessibilityLabel={t("dashboard.actions.profile_a11y")}
        className="flex-1 gap-3"
        onPressIn={() => setProfilePressed(true)}
        onPressOut={() => setProfilePressed(false)}
      >
        <Text
          numberOfLines={2}
          className="min-w-0 flex-1 text-[16px] font-medium leading-5 text-accent-foreground"
        >
          {greeting} <Text className="font-bold">{userName}</Text>
        </Text>
      </ProfileIdentity>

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
