import React, { useState } from "react";
import { View } from "react-native";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { Uniwind, useUniwind } from "uniwind";
import { ArthanaIcon } from "@/shared/components/icons";
import {
  AppBarWrapper,
  BodyWrapper,
  FloatingTabBar,
  type FloatingTabBarProps,
  type TabBarDesignVariant,
} from "@/shared/components/layout";
import { useTabBarVariant } from "@/shared/components/layout/tabBarVariantStore";
import { secureStorage } from "@/core/storage/secureStorage";
import { applyPersonaAccentTheme } from "@/core/theme/personaTheme";
import { usePersonaStore } from "@/features/quiz/presentation/usePersonaStore";
import { QuizMethodPickerSheet } from "@/features/quiz/presentation/components/QuizMethodPickerSheet";
import { SettingsContainer } from "../components/SettingsContainer";
import { SettingsOptionPickerSheet } from "../components/SettingsOptionPickerSheet";
import { SettingsProfileCard } from "../components/SettingsProfileCard";
import { SettingsRow, SettingsSection } from "../components/SettingsSection";

export function SettingsScreen() {
  const router = useRouter();
  const { t, i18n } = useTranslation();
  const { theme } = useUniwind();

  const [impulseAlertEnabled, setImpulseAlertEnabled] = useState(true);
  const { personaId: selectedPersonaId, setPersonaId: setSelectedPersonaId } = usePersonaStore();
  const [isMethodPickerOpen, setIsMethodPickerOpen] = useState(false);
  const [isLanguageSheetOpen, setIsLanguageSheetOpen] = useState(false);
  const [initialLang, setInitialLang] = useState<"id" | "en">("id");
  const [isNavBarSheetOpen, setIsNavBarSheetOpen] = useState(false);
  const { variant: tabBarVariant, setVariant: setTabBarVariant } = useTabBarVariant();

  const TAB_BAR_VARIANT_LABELS: Record<TabBarDesignVariant, string> = {
    split: "Split",
    monochrome: "Monochrome",
    docked: "Docked",
  };

  const handleSelectLanguage = async (nextLang: string) => {
    await i18n.changeLanguage(nextLang);
    await secureStorage.setItem("app_language", nextLang);
  };

  const handleSelectTabBarVariant = async (nextVariant: string) => {
    await setTabBarVariant(nextVariant as TabBarDesignVariant);
  };

  const isDarkMode = theme === "dark";
  const currentLang = i18n.language?.startsWith("en") ? "en" : "id";

  const handleToggleTheme = (enabled: boolean) => {
    Uniwind.setTheme(enabled ? "dark" : "light");
  };

  const handleResetSession = async () => {
    await secureStorage.removeItem("has_onboarded");
    setSelectedPersonaId("rule_50_30_20");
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
          personaId={selectedPersonaId}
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
            onPress={() =>
              router.push({ pathname: "/budget-preview", params: { persona: selectedPersonaId } })
            }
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
            onPress={() => {
              setInitialLang(currentLang);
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
            title="Nav Bar Style"
            valueText={TAB_BAR_VARIANT_LABELS[tabBarVariant]}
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

      <SettingsOptionPickerSheet
        isOpen={isLanguageSheetOpen}
        onOpenChange={setIsLanguageSheetOpen}
        title={t("settings.items.language")}
        options={[
          { id: "id", title: t("settings.items.language_id"), description: "Indonesia" },
          { id: "en", title: t("settings.items.language_en"), description: "English" },
        ]}
        selectedValue={currentLang}
        onPreviewChange={(nextLang) => {
          void i18n.changeLanguage(nextLang);
        }}
        onDismiss={() => {
          void i18n.changeLanguage(initialLang);
        }}
        onSelect={handleSelectLanguage}
      />

      <SettingsOptionPickerSheet
        isOpen={isNavBarSheetOpen}
        onOpenChange={setIsNavBarSheetOpen}
        title="Nav Bar Style"
        options={[
          {
            id: "split",
            title: "Split",
            description: "Floating pill tab bar with separate + button",
          },
          {
            id: "monochrome",
            title: "Monochrome",
            description: "Single floating bar with centered + button",
          },
          {
            id: "docked",
            title: "Docked",
            description: "Full-width bottom bar with centered + button",
          },
        ]}
        selectedValue={tabBarVariant}
        onSelect={handleSelectTabBarVariant}
        renderPreview={(draftVariant) => {
          const previewProps: FloatingTabBarProps = {
            state: {
              index: 0,
              routeNames: ["dashboard", "transactions", "goals", "gold-vault"],
              routes: [
                { key: "dashboard", name: "dashboard" },
                { key: "transactions", name: "transactions" },
                { key: "goals", name: "goals" },
                { key: "gold-vault", name: "gold-vault" },
              ],
              stale: false,
              type: "tab",
              history: [],
            } as unknown as FloatingTabBarProps["state"],
            descriptors: {
              dashboard: {
                options: {
                  title: t("dashboard.tabs.dashboard"),
                  tabBarIcon: ({ color, focused }: { color: string; focused: boolean }) => (
                    <ArthanaIcon name={focused ? "home" : "homeOutline"} size={20} color={color} />
                  ),
                },
              },
              transactions: {
                options: {
                  title: t("dashboard.tabs.transactions"),
                  tabBarIcon: ({ color, focused }: { color: string; focused: boolean }) => (
                    <ArthanaIcon
                      name={focused ? "transactions" : "transactionsOutline"}
                      size={20}
                      color={color}
                    />
                  ),
                },
              },
              goals: {
                options: {
                  title: t("dashboard.tabs.goals"),
                  tabBarIcon: ({ color, focused }: { color: string; focused: boolean }) => (
                    <ArthanaIcon
                      name={focused ? "goals" : "goalsOutline"}
                      size={20}
                      color={color}
                    />
                  ),
                },
              },
              "gold-vault": {
                options: {
                  title: t("dashboard.tabs.gold_vault"),
                  tabBarIcon: ({ color, focused }: { color: string; focused: boolean }) => (
                    <ArthanaIcon name={focused ? "gold" : "goldOutline"} size={20} color={color} />
                  ),
                },
              },
            } as unknown as FloatingTabBarProps["descriptors"],
            emitter: {
              emit: () => ({ defaultPrevented: false }),
            } as unknown as FloatingTabBarProps["emitter"],
            navigateToTab: () => {},
            insets: { top: 0, right: 0, bottom: 0, left: 0 },
            variant: draftVariant as TabBarDesignVariant,
            inline: true,
          };

          return (
            <View className="mb-3 overflow-hidden rounded-2xl border border-border bg-background py-3">
              <FloatingTabBar {...previewProps} />
            </View>
          );
        }}
      />
    </BodyWrapper>
  );
}
