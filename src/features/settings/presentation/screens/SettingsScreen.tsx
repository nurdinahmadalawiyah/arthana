import React, { useState } from "react";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { Uniwind, useUniwind } from "uniwind";
import { AppBarWrapper, BodyWrapper, type TabBarDesignVariant } from "@/shared/components/layout";
import { useTabBarVariant } from "@/shared/components/layout/tabBarVariantStore";
import { secureStorage } from "@/core/storage/secureStorage";
import { applyPersonaAccentTheme } from "@/core/theme/personaTheme";
import type { BudgetingPersonaId } from "@/features/quiz/domain/quizConfig";
import { QuizMethodPickerSheet } from "@/features/quiz/presentation/components/QuizMethodPickerSheet";
import { SettingsContainer } from "../components/SettingsContainer";
import { SettingsProfileCard } from "../components/SettingsProfileCard";
import { SettingsRow, SettingsSection } from "../components/SettingsSection";

export function SettingsScreen() {
  const router = useRouter();
  const { t, i18n } = useTranslation();
  const { theme } = useUniwind();

  const [impulseAlertEnabled, setImpulseAlertEnabled] = useState(true);
  const [selectedPersonaId, setSelectedPersonaId] = useState<BudgetingPersonaId>("rule_50_30_20");
  const [isMethodPickerOpen, setIsMethodPickerOpen] = useState(false);
  const { variant: tabBarVariant, setVariant: setTabBarVariant } = useTabBarVariant();

  const TAB_BAR_VARIANTS: readonly TabBarDesignVariant[] = ["split", "monochrome", "docked"];
  const TAB_BAR_VARIANT_LABELS: Record<TabBarDesignVariant, string> = {
    split: "Split",
    monochrome: "Monochrome",
    docked: "Docked",
  };

  const handleCycleTabBarVariant = async () => {
    const currentIndex = TAB_BAR_VARIANTS.indexOf(tabBarVariant);
    const nextVariant = TAB_BAR_VARIANTS[(currentIndex + 1) % TAB_BAR_VARIANTS.length];
    await setTabBarVariant(nextVariant);
  };

  const isDarkMode = theme === "dark";
  const currentLang = i18n.language?.startsWith("en") ? "en" : "id";

  const handleToggleLanguage = async () => {
    const nextLang = currentLang === "id" ? "en" : "id";
    await i18n.changeLanguage(nextLang);
    await secureStorage.setItem("app_language", nextLang);
  };

  const handleToggleTheme = (enabled: boolean) => {
    Uniwind.setTheme(enabled ? "dark" : "light");
  };

  const handleResetSession = async () => {
    await secureStorage.removeItem("has_onboarded");
    router.replace("/welcome");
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
          userName="Bestie Arthana"
          userInitial="B"
          accountSubtitle={t("settings.profile.guest_label")}
          personaBadgeLabel={t(`quiz.reveal.personas.${selectedPersonaId}.name`)}
          editActionLabel={t("settings.profile.edit_method")}
          onPressEditMethod={() => setIsMethodPickerOpen(true)}
        />

        <SettingsSection title={t("settings.sections.finance")}>
          <SettingsRow
            icon="sliders"
            title={t("settings.items.monthly_budget")}
            subtitle={t("settings.items.monthly_budget_desc")}
            showChevron
            onPress={() => router.push("/budget-preview")}
          />
          <SettingsRow
            icon="refresh"
            title={t("settings.items.retake_quiz")}
            subtitle={t("settings.items.retake_quiz_desc")}
            showChevron
            isLast
            onPress={() => router.push("/quiz-intro")}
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
            onPress={handleToggleLanguage}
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
            title="Nav Bar Style"
            valueText={TAB_BAR_VARIANT_LABELS[tabBarVariant]}
            showChevron
            onPress={handleCycleTabBarVariant}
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

        <SettingsSection title={t("settings.sections.account")}>
          <SettingsRow
            icon="logOut"
            title={t("settings.items.logout")}
            accessibilityLabel={t("settings.items.logout_a11y")}
            isDanger
            isLast
            onPress={handleResetSession}
          />
        </SettingsSection>
      </SettingsContainer>

      <QuizMethodPickerSheet
        isOpen={isMethodPickerOpen}
        onOpenChange={setIsMethodPickerOpen}
        selectedPersonaId={selectedPersonaId}
        recommendedPersonaId="rule_50_30_20"
        onApply={(nextPersonaId) => {
          setSelectedPersonaId(nextPersonaId);
          applyPersonaAccentTheme(nextPersonaId);
        }}
        onRetakeQuiz={() => router.push("/quiz-intro")}
      />
    </BodyWrapper>
  );
}