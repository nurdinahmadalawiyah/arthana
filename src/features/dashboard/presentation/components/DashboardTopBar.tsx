import { ArthanaAvatar, ArthanaPressableSurface } from "@/shared/components/ui";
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
  onPressGreeting?: () => void;
  onPressNotifications?: () => void;
  onPressSettings?: () => void;
}

export function DashboardTopBar({
  greeting,
  userName,
  userInitial,
  photoUrl,
  onPressProfile,
  onPressGreeting,
  onPressNotifications,
  onPressSettings,
}: DashboardTopBarProps) {
  const { t } = useTranslation();
  const [profilePressed, setProfilePressed] = useState(false);
  const unreadCount = useNotificationPreviewStore((state) => state.unreadIds.length);

  return (
    <View className="flex-row items-center justify-between gap-3">
      <View className="min-w-0 flex-1 flex-row items-center gap-3">
        <ArthanaPressableSurface
          onPress={onPressProfile}
          accessibilityLabel={t("dashboard.actions.profile_a11y")}
          onPressIn={() => setProfilePressed(true)}
          onPressOut={() => setProfilePressed(false)}
        >
          <ArthanaAvatar
            photoUrl={photoUrl}
            className={`size-10 border-on-primary-border ${profilePressed ? "bg-on-primary-avatar-pressed" : "bg-on-primary-avatar"}`}
          >
            <Text className="text-[15px] font-bold text-accent-foreground">{userInitial}</Text>
          </ArthanaAvatar>
        </ArthanaPressableSurface>
        <ArthanaPressableSurface
          onPress={onPressGreeting}
          accessibilityLabel={t("dashboard.greeting_name.edit_a11y", { name: userName })}
          className="min-h-10 min-w-0 flex-1 justify-center active:opacity-80"
        >
          <Text
            numberOfLines={2}
            className="text-[16px] font-medium leading-5 text-accent-foreground"
          >
            {greeting} <Text className="font-bold">{userName}</Text>
          </Text>
        </ArthanaPressableSurface>
      </View>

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
