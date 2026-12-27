import { Fragment, useState } from "react";
import { Text, View } from "react-native";
import { useTranslation } from "react-i18next";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { AppBarWrapper, BodyWrapper } from "@/shared/components/layout";
import {
  ArthanaEmptyState,
  ArthanaGroupedCard,
  ArthanaTab,
  ArthanaLinkButton,
  ArthanaSectionHeader,
} from "@/shared/components/ui";
import { NotificationRow } from "../components/notification-row";
import {
  NOTIFICATION_GROUPS,
  NOTIFICATION_PREVIEW,
  useNotificationPreviewStore,
} from "../store/notification-preview-store";

type NotificationFilter = "all" | "unread";

export function NotificationScreen() {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const [filter, setFilter] = useState<NotificationFilter>("all");
  const unreadIds = useNotificationPreviewStore((state) => state.unreadIds);
  const markAsRead = useNotificationPreviewStore((state) => state.markAsRead);
  const markAllAsRead = useNotificationPreviewStore((state) => state.markAllAsRead);
  const visibleNotifications = NOTIFICATION_PREVIEW.filter(
    (notification) => filter === "all" || unreadIds.includes(notification.id)
  );

  return (
    <BodyWrapper
      scrollable
      withScrollShadow
      header={
        <>
          <AppBarWrapper
            title={t("notifications.title")}
            backAccessibilityLabel={t("notifications.back_a11y")}
          />
          <View className="mx-auto w-full max-w-2xl gap-2 pb-3 pt-3">
            <ArthanaTab<NotificationFilter>
              items={[
                { value: "all", label: t("notifications.filters.all") },
                { value: "unread", label: t("notifications.filters.unread") },
              ]}
              value={filter}
              onValueChange={setFilter}
              preferredTabWidth="fill"
              accessibilityLabel={t("notifications.filters.label")}
            />
            <View className="min-h-10 flex-row items-center justify-between gap-3">
              <Text className="flex-1 text-[13px] font-medium text-muted">
                {unreadIds.length > 0
                  ? t("notifications.unread_count", { count: unreadIds.length })
                  : t("notifications.all_read")}
              </Text>
              {unreadIds.length > 0 && (
                <ArthanaLinkButton
                  accessibilityRole="button"
                  onPress={markAllAsRead}
                  className="h-auto min-h-10 justify-center px-0 py-2 active:opacity-70"
                >
                  <Text className="text-right text-[13px] font-semibold text-accent">
                    {t("notifications.mark_all_read")}
                  </Text>
                </ArthanaLinkButton>
              )}
            </View>
          </View>
        </>
      }
    >
      <View
        className="mx-auto w-full max-w-2xl gap-5"
        style={{ paddingBottom: Math.max(insets.bottom, 16) }}
      >
        {visibleNotifications.length === 0 ? (
          <ArthanaEmptyState
            title={t(`notifications.empty.${filter}.title`)}
            description={t(`notifications.empty.${filter}.description`)}
          />
        ) : (
          NOTIFICATION_GROUPS.map((group) => {
            const notifications = visibleNotifications.filter(
              (notification) => notification.group === group
            );
            if (notifications.length === 0) return null;

            return (
              <View key={group} className="gap-2">
                <ArthanaSectionHeader variant="group" title={t(`notifications.groups.${group}`)} />
                <ArthanaGroupedCard>
                  {notifications.map((notification, index) => (
                    <Fragment key={notification.id}>
                      {index > 0 && <ArthanaGroupedCard.Divider />}
                      <NotificationRow
                        notification={notification}
                        isUnread={unreadIds.includes(notification.id)}
                        onRead={() => markAsRead(notification.id)}
                      />
                    </Fragment>
                  ))}
                </ArthanaGroupedCard>
              </View>
            );
          })
        )}
      </View>
    </BodyWrapper>
  );
}
