import { arthanaTypography } from "@/shared/components/ui/ArthanaTypography";
import { Text, View } from "react-native";
import { useTranslation } from "react-i18next";
import { ArthanaGroupedCard, ArthanaIconBox } from "@/shared/components/ui";
import type { NotificationPreview } from "../store/notification-preview-store";

interface NotificationRowProps {
  notification: NotificationPreview;
  isUnread: boolean;
  onRead: () => void;
}

export function NotificationRow({ notification, isUnread, onRead }: NotificationRowProps) {
  const { t } = useTranslation();
  const translationKey = `notifications.samples.${notification.id}`;
  const title = t(`${translationKey}.title`);
  const description = t(`${translationKey}.description`);
  const time = t(`${translationKey}.time`);

  const content = (
    <View className="flex-1 flex-row items-start gap-3">
      <ArthanaIconBox name={notification.icon} tone={notification.tone} size={21} />
      <View className="min-w-0 flex-1 gap-1">
        <Text className={`text-[15px] text-foreground ${isUnread ? "font-bold" : "font-semibold"}`}>
          {title}
        </Text>
        <Text className="text-[13px] leading-5 text-muted">{description}</Text>
        <Text className={arthanaTypography.caption}>{time}</Text>
      </View>
      <View className="w-2 items-center pt-1.5">
        {isUnread && <View className="size-2 rounded-full bg-danger" />}
      </View>
    </View>
  );

  if (isUnread) {
    return (
      <ArthanaGroupedCard.Row
        className="bg-accent/5"
        accessibilityLabel={`${title}. ${description}. ${time}. ${t("notifications.filters.unread")}`}
        accessibilityHint={t("notifications.mark_read")}
        onPress={onRead}
      >
        {content}
      </ArthanaGroupedCard.Row>
    );
  }

  return (
    <ArthanaGroupedCard.Row className="flex-col items-stretch gap-0">
      {content}
    </ArthanaGroupedCard.Row>
  );
}
