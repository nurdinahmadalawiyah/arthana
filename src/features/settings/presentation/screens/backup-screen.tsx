import { useState } from "react";
import { Text, View } from "react-native";
import { Redirect } from "expo-router";
import { useTranslation } from "react-i18next";
import { Surface } from "heroui-native/surface";
import {
  useSessionStore,
  selectIsGoogleConnected,
} from "@/features/auth/presentation/store/session-store";
import { AppBarWrapper, BodyWrapper, SettingsContainer } from "@/shared/components/layout";
import {
  ArthanaButton,
  ArthanaIconBox,
  SettingsRow,
  SettingsSection,
} from "@/shared/components/ui";

export function BackupScreen() {
  const { t } = useTranslation();
  const isGoogleConnected = useSessionStore(selectIsGoogleConnected);
  const [autoBackup, setAutoBackup] = useState(false);

  if (!isGoogleConnected) return <Redirect href="/settings" />;

  return (
    <BodyWrapper
      scrollable
      header={
        <AppBarWrapper
          title={t("settings.backup.title")}
          backAccessibilityLabel={t("security.app_lock.back_to_settings")}
        />
      }
    >
      <SettingsContainer>
        <Surface className="gap-4 rounded-3xl border border-border bg-surface p-4">
          <View className="flex-row items-center gap-3">
            <ArthanaIconBox name="cloudBackup" tone="accent" size={24} boxSize={48} />
            <View className="flex-1 gap-1">
              <Text className="text-[17px] font-bold text-foreground">Google Drive</Text>
              <Text className="text-[13px] leading-4 text-muted">
                {t("settings.backup.drive_description")}
              </Text>
            </View>
          </View>

          <View className="gap-1 border-t border-border pt-4">
            <Text className="text-[13px] text-muted">{t("settings.backup.last_backup")}</Text>
            <Text className="text-base font-semibold text-foreground">
              {t("settings.backup.never_backed_up")}
            </Text>
          </View>

          <ArthanaButton size="md" isDisabled>
            {t("settings.backup.backup_now")}
          </ArthanaButton>
        </Surface>

        <SettingsSection title={t("settings.backup.options")}>
          <SettingsRow
            icon="refresh"
            title={t("settings.backup.auto_backup")}
            subtitle={t("settings.backup.auto_backup_desc")}
            switchValue={autoBackup}
            onSwitchChange={setAutoBackup}
            isLast
          />
        </SettingsSection>

        <SettingsSection title={t("settings.backup.restore_section")}>
          <SettingsRow
            icon="cloudRestore"
            title={t("settings.backup.restore")}
            subtitle={t("settings.backup.restore_empty")}
            isLast
          />
        </SettingsSection>
      </SettingsContainer>
    </BodyWrapper>
  );
}
