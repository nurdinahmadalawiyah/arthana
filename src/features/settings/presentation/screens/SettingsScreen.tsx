import React, { useRef, useState } from "react";
import { View } from "react-native";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { useUniwind } from "uniwind";
import { ArthanaIcon } from "@/shared/components/icons";
import {
  AppBarWrapper,
  BodyWrapper,
  FloatingTabBarPreview,
  SettingsContainer,
  type TabBarDesignVariant,
} from "@/shared/components/layout";
import { SettingsRow, SettingsSection, useArthanaToast } from "@/shared/components/ui";
import { TAB_BAR_VARIANTS, useTabBarVariant } from "@/shared/components/layout/tabBarVariantStore";
import { saveLanguagePreference } from "@/core/i18n/language-preferences";
import { logException } from "@/core/logger/logger";
import {
  selectCanDisconnectGoogle,
  useSessionStore,
  selectIsGoogleConnected,
  selectHasGoogleLink,
  selectGooglePhoto,
} from "@/features/auth/presentation/session-api";
import { DisconnectGoogleDialog } from "@/features/auth/presentation/components/DisconnectGoogleDialog";
import { setThemeMode } from "@/core/theme/themePreferences";
import { useProfilePersona } from "@/shared/hooks/useProfilePersona";
import { FactoryResetDialog } from "../components/FactoryResetDialog";
import { SettingsOptionPickerSheet } from "../components/SettingsOptionPickerSheet";
import { SettingsProfileCard } from "../components/SettingsProfileCard";

export function SettingsScreen() {
  const router = useRouter();
  const { t, i18n } = useTranslation();
  const { theme } = useUniwind();
  const { show } = useArthanaToast();
  const reportPreferenceError = (error: unknown) => {
    logException("[Preferences] save", error);
    show({ variant: "danger", title: t("settings.preference_save_error") });
  };
  const photoUrl = useSessionStore(selectGooglePhoto);
  const profileName = useSessionStore((state) => state.local.profile?.displayName);
  const isGoogleConnected = useSessionStore(selectIsGoogleConnected);
  const hasGoogleLink = useSessionStore(selectHasGoogleLink);
  const canDisconnectGoogle = useSessionStore(selectCanDisconnectGoogle);
  const googleRequired = hasGoogleLink
    ? "settings.items.google_reconnect_required"
    : "settings.items.google_required";
  const openLogin = () => router.push({ pathname: "/auth", params: { from: "settings" } });

  const [isDisconnectOpen, setIsDisconnectOpen] = useState(false);
  const [isFactoryResetOpen, setIsFactoryResetOpen] = useState(false);
  const [impulseAlertEnabled, setImpulseAlertEnabled] = useState(true);
  const selectedPersonaId = useProfilePersona();
  const languageBeforePreview = useRef<"id" | "en">("id");
  const [isLanguageSheetOpen, setIsLanguageSheetOpen] = useState(false);
  const [isNavBarSheetOpen, setIsNavBarSheetOpen] = useState(false);
  const { variant: tabBarVariant, setVariant: setTabBarVariant } = useTabBarVariant();

  const handleSelectLanguage = async (nextLang: string) => {
    try {
      await saveLanguagePreference(nextLang);
    } catch (error) {
      await i18n.changeLanguage(languageBeforePreview.current);
      reportPreferenceError(error);
      throw error;
    }
  };

  const handleSelectTabBarVariant = async (nextVariant: string) => {
    try {
      await setTabBarVariant(nextVariant as TabBarDesignVariant);
    } catch (error) {
      reportPreferenceError(error);
      throw error;
    }
  };

  const isDarkMode = theme === "dark";
  const currentLang = i18n.language?.startsWith("en") ? "en" : "id";

  const handleToggleTheme = (enabled: boolean) => {
    void setThemeMode(enabled ? "dark" : "light").catch(reportPreferenceError);
  };

  return (
    <BodyWrapper
      scrollable
      header={
        <AppBarWrapper
          title={t("settings.title")}
          backAccessibilityLabel={t("settings.back_a11y")}
        />
      }
    >
      <SettingsContainer>
        <SettingsProfileCard
          userName={
            profileName || t(isGoogleConnected ? "dashboard.google_name" : "dashboard.guest_name")
          }
          personaId={selectedPersonaId}
          photoUrl={photoUrl}
          subtitle={t("settings.profile.view_profile")}
          accessibilityLabel={t("settings.profile.view_profile")}
          onPress={() => router.push("/profile")}
        />

        <SettingsSection title={t("settings.sections.finance")}>
          <SettingsRow
            icon="sliders"
            title={t("settings.items.monthly_budget")}
            subtitle={t("settings.items.monthly_budget_desc")}
            showChevron
            isLast
            onPress={() => router.push("/budget")}
          />
        </SettingsSection>

        <SettingsSection title={t("settings.sections.preferences")}>
          <SettingsRow
            icon="globe"
            title={t("settings.items.language")}
            valueText={
              currentLang === "id"
                ? t("settings.items.language_id")
                : t("settings.items.language_en")
            }
            showChevron
            onPress={() => {
              languageBeforePreview.current = currentLang;
              setIsLanguageSheetOpen(true);
            }}
          />
          <SettingsRow
            icon={isDarkMode ? "moon" : "sun"}
            title={t("settings.items.dark_mode")}
            subtitle={t("settings.items.dark_mode_desc")}
            switchValue={isDarkMode}
            onSwitchChange={handleToggleTheme}
          />
          <SettingsRow
            icon="sliders"
            title={t("settings.navigation_style.title")}
            valueText={t(`settings.navigation_style.variants.${tabBarVariant}.title`)}
            showChevron
            onPress={() => setIsNavBarSheetOpen(true)}
          />
          <SettingsRow
            icon="bell"
            title={t("settings.items.impulse_reminder")}
            subtitle={t("settings.items.impulse_reminder_desc")}
            switchValue={impulseAlertEnabled}
            onSwitchChange={setImpulseAlertEnabled}
            isLast
          />
        </SettingsSection>

        <SettingsSection title={t("settings.sections.security_backup")}>
          <SettingsRow
            icon="lockClosed"
            title={t("security.app_lock.title")}
            subtitle={t(isGoogleConnected ? "security.app_lock.description" : googleRequired)}
            showChevron
            onPress={isGoogleConnected ? () => router.push("/app-lock-preview") : openLogin}
          />
          <SettingsRow
            icon="cloudBackup"
            title={t("settings.backup.title")}
            subtitle={t(isGoogleConnected ? "settings.backup.description" : googleRequired)}
            showChevron
            isLast
            onPress={isGoogleConnected ? () => router.push("/backup") : openLogin}
          />
        </SettingsSection>

        <SettingsSection title={t("settings.sections.about")}>
          <SettingsRow
            icon="shieldOutline"
            title={t("settings.items.privacy_policy")}
            showChevron
            onPress={() => {}}
          />
          <SettingsRow
            icon="documentText"
            title={t("settings.items.terms_service")}
            showChevron
            onPress={() => {}}
          />
          <SettingsRow
            icon="badge"
            title={t("settings.items.app_version")}
            valueText="v1.0.0"
            isLast
          />
        </SettingsSection>

        <SettingsSection title={t("settings.sections.data")}>
          {canDisconnectGoogle && (
            <SettingsRow
              icon="logOut"
              title={t("profile.account.disconnect_google")}
              isDanger
              onPress={() => setIsDisconnectOpen(true)}
            />
          )}
          <SettingsRow
            icon="trash"
            title={t("settings.factory_reset.title")}
            subtitle={t("settings.factory_reset.description")}
            isDanger
            isLast
            onPress={() => setIsFactoryResetOpen(true)}
          />
        </SettingsSection>
      </SettingsContainer>

      <DisconnectGoogleDialog isOpen={isDisconnectOpen} onOpenChange={setIsDisconnectOpen} />
      <FactoryResetDialog
        isOpen={isFactoryResetOpen}
        onClose={() => setIsFactoryResetOpen(false)}
      />
      <SettingsOptionPickerSheet
        isOpen={isLanguageSheetOpen}
        onOpenChange={setIsLanguageSheetOpen}
        title={t("settings.items.language")}
        options={[
          { id: "id", title: t("settings.items.language_id") },
          { id: "en", title: t("settings.items.language_en") },
        ]}
        selectedValue={currentLang}
        onPreviewChange={(nextLang) => {
          void i18n.changeLanguage(nextLang);
        }}
        onDismiss={() => {
          void i18n.changeLanguage(languageBeforePreview.current);
        }}
        onSelect={handleSelectLanguage}
      />

      <SettingsOptionPickerSheet
        isOpen={isNavBarSheetOpen}
        onOpenChange={setIsNavBarSheetOpen}
        title={t("settings.navigation_style.title")}
        options={TAB_BAR_VARIANTS.map((variant) => ({
          id: variant,
          title: t(`settings.navigation_style.variants.${variant}.title`),
          description: t(`settings.navigation_style.variants.${variant}.description`),
        }))}
        selectedValue={tabBarVariant}
        onSelect={handleSelectTabBarVariant}
        renderPreview={(draftVariant) => (
          <View className="mb-3 overflow-hidden rounded-2xl border border-border bg-background py-3">
            <FloatingTabBarPreview
              variant={draftVariant as TabBarDesignVariant}
              items={[
                {
                  key: "dashboard",
                  label: t("dashboard.tabs.dashboard"),
                  icon: ({ color, focused }) => (
                    <ArthanaIcon name={focused ? "home" : "homeOutline"} size={20} color={color} />
                  ),
                },
                {
                  key: "transactions",
                  label: t("dashboard.tabs.transactions"),
                  icon: ({ color, focused }) => (
                    <ArthanaIcon
                      name={focused ? "transactions" : "transactionsOutline"}
                      size={20}
                      color={color}
                    />
                  ),
                },
                {
                  key: "goals",
                  label: t("dashboard.tabs.goals"),
                  icon: ({ color, focused }) => (
                    <ArthanaIcon
                      name={focused ? "goals" : "goalsOutline"}
                      size={20}
                      color={color}
                    />
                  ),
                },
                {
                  key: "gold-vault",
                  label: t("dashboard.tabs.gold_vault"),
                  icon: ({ color, focused }) => (
                    <ArthanaIcon name={focused ? "gold" : "goldOutline"} size={20} color={color} />
                  ),
                },
              ]}
            />
          </View>
        )}
      />
    </BodyWrapper>
  );
}
