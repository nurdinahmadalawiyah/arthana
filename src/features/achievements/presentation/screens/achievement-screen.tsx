import { Text, View } from "react-native";
import { useTranslation } from "react-i18next";
import { Surface } from "heroui-native/surface";
import { useThemeColor } from "heroui-native/hooks";
import { AppBarWrapper, BodyWrapper, SettingsContainer } from "@/shared/components/layout";
import { ArthanaIcon, ArthanaIconBox, SettingsSection } from "@/shared/components/ui";
import { ACHIEVEMENT_PREVIEW, ACHIEVEMENT_PREVIEW_SUMMARY } from "../achievement-preview";

export function AchievementScreen() {
  const { t } = useTranslation();
  const [accent, muted] = useThemeColor(["accent", "muted"]);
  const { count, total } = ACHIEVEMENT_PREVIEW_SUMMARY;
  const collectedLabel = t("achievements.collected", { count, total });

  return (
    <BodyWrapper
      scrollable
      header={
        <AppBarWrapper
          title={t("achievements.title")}
          backAccessibilityLabel={t("achievements.back_a11y")}
        />
      }
    >
      <SettingsContainer>
        <Surface className="gap-4 rounded-3xl border border-border bg-surface p-4">
          <View className="flex-row items-center gap-3.5">
            <ArthanaIconBox name="trophy" tone="accent" boxSize={48} size={24} />
            <Text className="flex-1 text-[17px] font-bold leading-6 text-foreground">
              {collectedLabel}
            </Text>
          </View>
          <View
            accessible
            accessibilityRole="progressbar"
            accessibilityLabel={collectedLabel}
            accessibilityValue={{ min: 0, max: total, now: count }}
            className="h-2 w-full overflow-hidden rounded-full bg-default/70"
          >
            <View
              className="h-full rounded-full bg-accent"
              style={{ width: `${(count / total) * 100}%` }}
            />
          </View>
        </Surface>

        {([true, false] as const).map((earned) => {
          const items = ACHIEVEMENT_PREVIEW.filter((item) => item.earned === earned);
          const status = t(earned ? "achievements.earned" : "achievements.locked");

          return (
            <SettingsSection key={String(earned)} title={status}>
              {items.map((item, index) => {
                const title = t(`achievements.badges.${item.id}.title`);
                const description = t(`achievements.badges.${item.id}.description`);

                return (
                  <View
                    key={item.id}
                    accessible
                    accessibilityLabel={`${title}. ${description} ${status}.`}
                    className={`flex-row items-center gap-3.5 px-4 py-3.5 ${index < items.length - 1 ? "border-b border-border" : ""}`}
                  >
                    <ArthanaIconBox
                      name={item.icon}
                      tone={earned ? "accent" : "neutral"}
                      iconColor={earned ? accent : muted}
                      boxSize={44}
                      size={22}
                      className="rounded-full"
                    />
                    <View className="flex-1 gap-1">
                      <Text className="text-[15px] font-semibold text-foreground">{title}</Text>
                      <Text className="text-[12px] leading-4 text-muted">{description}</Text>
                    </View>
                    <ArthanaIcon
                      name={earned ? "checkCircle" : "lockClosed"}
                      color={earned ? accent : muted}
                      size={18}
                    />
                  </View>
                );
              })}
            </SettingsSection>
          );
        })}
      </SettingsContainer>
    </BodyWrapper>
  );
}
