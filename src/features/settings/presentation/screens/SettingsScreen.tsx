import React, { useEffect, useState } from "react";
import { useWindowDimensions, View } from "react-native";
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
import {
  DASHBOARD_PATTERNS,
  isDashboardPattern,
  saveDashboardPattern,
  useDashboardPattern,
} from "@/core/theme/dashboard-pattern";
import { TAB_BAR_VARIANTS, useTabBarVariant } from "@/shared/components/layout/tabBarVariantStore";
import {
  LANGUAGE_PREFERENCES,
  cancelLanguagePreview,
  previewLanguagePreference,
  saveLanguagePreference,
  useLanguagePreference,
} from "@/core/i18n/language-preferences";
import { logException } from "@/core/logger/logger";
import {
  selectCanDisconnectGoogle,
  useSessionStore,
  selectIsGoogleConnected,
  selectHasGoogleLink,
  selectGooglePhoto,
  selectEffectiveDisplayName,
} from "@/features/auth/presentation/session-api";
import { DisconnectGoogleDialog } from "@/features/auth/presentation/components/DisconnectGoogleDialog";
import {
  THEME_MODES,
  cancelThemePreview,
  previewThemeMode,
  setThemeMode,
  useThemePreference,
} from "@/core/theme/themePreferences";
import { useProfilePersona } from "@/shared/hooks/useProfilePersona";
import { FactoryResetDialog } from "../components/FactoryResetDialog";
import { DashboardPatternPreview } from "../components/DashboardPatternPreview";
import { SettingsOptionPickerSheet } from "../components/SettingsOptionPickerSheet";
import { SettingsProfileCard } from "../components/SettingsProfileCard";

export function SettingsScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const { theme } = useUniwind();
  const { show } = useArthanaToast();
  const reportPreferenceError = (error: unknown) => {
    logException("[Preferences] save", error);
    show({ variant: "danger", title: t("settings.preference_save_error") });
  };
  const photoUrl = useSessionStore(selectGooglePhoto);
  const displayName = useSessionStore(selectEffectiveDisplayName);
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
  const languagePreference = useLanguagePreference();
  const [isLanguageSheetOpen, setIsLanguageSheetOpen] = useState(false);
  const [isThemeSheetOpen, setIsThemeSheetOpen] = useState(false);
  const [isPatternSheetOpen, setIsPatternSheetOpen] = useState(false);
  const dashboardPattern = useDashboardPattern();
  const patternLabel = t(`settings.dashboard_pattern.variants.${dashboardPattern}`);
  const { width, fontScale } = useWindowDimensions();
  const stackPatternLabel = width / fontScale < 375;
  const [isNavBarSheetOpen, setIsNavBarSheetOpen] = useState(false);
  const { variant: tabBarVariant, setVariant: setTabBarVariant } = useTabBarVariant();
  const themeMode = useThemePreference();

  useEffect(() => () => cancelThemePreview(), []);

  const handleSelectLanguage = async (nextLang: string) => {
    try {
      await saveLanguagePreference(nextLang);
    } catch (error) {
      reportPreferenceError(error);
      throw error;
    }
  };

  const handleSelectTheme = async (nextMode: string) => {
    try {
      await setThemeMode(nextMode);
    } catch (error) {
      reportPreferenceError(error);
      throw error;
    }
  };

  const handleSelectPattern = async (nextPattern: string) => {
    try {
      await saveDashboardPattern(nextPattern);
    } catch (error) {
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

  return (
    <BodyWrapper
      scrollable
      withScrollShadow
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
            displayName || t(isGoogleConnected ? "dashboard.google_name" : "dashboard.guest_name")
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
            valueText={t(`settings.items.language_${languagePreference}`)}
            showChevron
            onPress={() => setIsLanguageSheetOpen(true)}
          />
          <SettingsRow
            icon={theme === "dark" ? "moon" : "sun"}
            title={t("settings.items.theme")}
            valueText={t(`settings.items.theme_${themeMode}`)}
            showChevron
            onPress={() => setIsThemeSheetOpen(true)}
          />
          <SettingsRow
            icon="homeOutline"
            title={t("settings.dashboard_pattern.title")}
            accessibilityLabel={`${t("settings.dashboard_pattern.title")}, ${patternLabel}`}
            subtitle={stackPatternLabel ? patternLabel : undefined}
            valueText={stackPatternLabel ? undefined : patternLabel}
            showChevron
            onPress={() => setIsPatternSheetOpen(true)}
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
        options={LANGUAGE_PREFERENCES.map((id) => ({
          id,
          title: t(`settings.items.language_${id}`),
        }))}
        selectedValue={languagePreference}
        onPreviewChange={(nextLang) => {
          void previewLanguagePreference(nextLang).catch(reportPreferenceError);
        }}
        onDismiss={() => {
          void cancelLanguagePreview().catch(reportPreferenceError);
        }}
        onSelect={handleSelectLanguage}
      />

      <SettingsOptionPickerSheet
        isOpen={isThemeSheetOpen}
        onOpenChange={setIsThemeSheetOpen}
        title={t("settings.items.theme")}
        options={THEME_MODES.map((mode) => ({
          id: mode,
          title: t(`settings.items.theme_${mode}`),
          description: mode === "system" ? t("settings.items.theme_system_desc") : undefined,
        }))}
        selectedValue={themeMode}
        onPreviewChange={(nextMode) => {
          try {
            previewThemeMode(nextMode);
          } catch (error) {
            reportPreferenceError(error);
          }
        }}
        onDismiss={cancelThemePreview}
        onSelect={handleSelectTheme}
      />

      <SettingsOptionPickerSheet
        isOpen={isPatternSheetOpen}
        onOpenChange={setIsPatternSheetOpen}
        title={t("settings.dashboard_pattern.title")}
        options={DASHBOARD_PATTERNS.map((pattern) => ({
          id: pattern,
          title: t(`settings.dashboard_pattern.variants.${pattern}`),
        }))}
        selectedValue={dashboardPattern}
        onSelect={handleSelectPattern}
        renderPreview={(draft) => (
          <DashboardPatternPreview pattern={isDashboardPattern(draft) ? draft : dashboardPattern} />
        )}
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
