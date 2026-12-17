import { Text, View } from "react-native";
import { useTranslation } from "react-i18next";
import { Surface } from "heroui-native/surface";
import { AppBarWrapper, BodyWrapper, SettingsContainer } from "@/shared/components/layout";
import { ArthanaIconBox } from "@/shared/components/ui";
import { useResponsive } from "@/shared/hooks/useResponsive";
import { ACHIEVEMENT_PREVIEW, ACHIEVEMENT_PREVIEW_SUMMARY } from "../achievement-preview";
import { AchievementBadge } from "../components/achievement-badge";

export function AchievementScreen() {
  const { t } = useTranslation();
  const { width } = useResponsive();
  const { count, total } = ACHIEVEMENT_PREVIEW_SUMMARY;
  const collectedLabel = t("achievements.collected", { count, total });
  const columns = width >= 768 ? 3 : width >= 320 ? 2 : 1;
  const rows = Array.from({ length: Math.ceil(total / columns) }, (_, index) =>
    ACHIEVEMENT_PREVIEW.slice(index * columns, (index + 1) * columns)
  );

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

        <View className="gap-3">
          {rows.map((row) => (
            <View key={row[0]?.id} className="flex-row items-stretch gap-3">
              {row.map((item) => {
                const title = t(`achievements.badges.${item.id}.title`);
                const description = t(`achievements.badges.${item.id}.description`);
                const status = t(item.earned ? "achievements.earned" : "achievements.locked");

                return (
                  <Surface
                    key={item.id}
                    accessible
                    accessibilityLabel={`${title}. ${description} ${status}.`}
                    className="min-w-0 flex-1 items-center gap-2.5 rounded-3xl border border-border bg-surface px-3 py-4"
                  >
                    <AchievementBadge id={item.id} earned={item.earned} />
                    <View className="w-full min-w-0 flex-1 items-center gap-1.5">
                      <Text className="text-center text-[15px] font-bold leading-5 text-foreground">
                        {title}
                      </Text>
                      <Text className="text-center text-[12px] leading-4 text-muted">
                        {description}
                      </Text>
                    </View>
                    <Text
                      className={`text-center text-[11px] font-medium ${item.earned ? "text-foreground" : "text-muted"}`}
                    >
                      {status}
                    </Text>
                  </Surface>
                );
              })}
              {Array.from({ length: columns - row.length }, (_, index) => (
                <View key={`spacer-${index}`} className="flex-1" />
              ))}
            </View>
          ))}
        </View>
      </SettingsContainer>
    </BodyWrapper>
  );
}
