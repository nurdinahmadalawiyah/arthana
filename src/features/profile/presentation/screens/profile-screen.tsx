import { useState } from "react";
import { Text, View } from "react-native";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { Surface } from "heroui-native/surface";
import { setThemePersona } from "@/features/quiz/presentation/store/profile-persona";
import { ACHIEVEMENT_PREVIEW_SUMMARY } from "@/features/achievements/presentation/achievement-preview";
import { useSessionStore } from "@/features/auth/presentation/store/session-store";
import { DisconnectGoogleDialog } from "@/features/auth/presentation/components/DisconnectGoogleDialog";
import { DEFAULT_REVEAL_PERSONA } from "@/features/quiz/domain/quizRevealConfig";
import { QuizMethodPickerSheet } from "@/features/quiz/presentation/components/QuizMethodPickerSheet";
import { QuizRetakeConfirmDialog } from "@/features/quiz/presentation/components/QuizRetakeConfirmDialog";
import { usePersonaStore } from "@/features/quiz/presentation/usePersonaStore";
import { AppBarWrapper, BodyWrapper, SettingsContainer } from "@/shared/components/layout";
import { ArthanaAvatar, SettingsRow, SettingsSection } from "@/shared/components/ui";
import { ArthanaCatMascot, profilePose } from "@/shared/components/ui/ArthanaCatMascot";

export function ProfileScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const personaId = usePersonaStore((state) => state.personaId);
  const isGoogleConnected = useSessionStore((state) => state.session.status === "google");
  const [isDisconnectOpen, setIsDisconnectOpen] = useState(false);
  const [isMethodPickerOpen, setIsMethodPickerOpen] = useState(false);
  const [isRetakeConfirmOpen, setIsRetakeConfirmOpen] = useState(false);
  const photoUrl = useSessionStore((state) =>
    state.session.status === "google" ? state.session.identity.photoUrl : null
  );
  const profileName = useSessionStore((state) => state.session.profile?.displayName);
  const userName =
    profileName || t(isGoogleConnected ? "dashboard.google_name" : "dashboard.guest_name");
  const personaKey = `quiz.reveal.personas.${personaId}`;
  const openLogin = () => router.push({ pathname: "/auth", params: { from: "profile" } });
  const retakeQuiz = () => router.push("/quiz-intro");

  return (
    <BodyWrapper
      scrollable
      header={
        <AppBarWrapper title={t("profile.title")} backAccessibilityLabel={t("profile.back_a11y")} />
      }
    >
      <SettingsContainer>
        <Surface className="rounded-3xl border border-border bg-surface p-4">
          <View className="flex-row items-center gap-3.5">
            <ArthanaAvatar photoUrl={photoUrl}>
              <Text className="text-[21px] font-bold text-accent">{userName.charAt(0)}</Text>
            </ArthanaAvatar>
            <View className="flex-1 gap-0.5">
              <Text className="text-[17px] font-bold text-foreground">{userName}</Text>
              <Text className="text-[13px] leading-4 text-muted">
                {t(
                  isGoogleConnected ? "profile.account.google_label" : "profile.account.guest_label"
                )}
              </Text>
            </View>
          </View>
        </Surface>

        <SettingsSection title={t("profile.financial_profile")}>
          <View className="flex-row items-center gap-3.5 border-b border-border px-4 py-3.5">
            <ArthanaCatMascot personaId={personaId} pose={profilePose[personaId]} size={76} />
            <View className="flex-1 gap-1">
              <Text
                accessibilityRole="header"
                className="text-[17px] font-bold leading-6 text-foreground"
              >
                {t(`${personaKey}.name`)}
              </Text>
              <Text className="text-[12px] leading-4 text-muted">
                {t(`${personaKey}.subtitle`)}
              </Text>
            </View>
          </View>
          <SettingsRow
            icon="sliders"
            title={t("profile.edit_method")}
            showChevron
            onPress={() => setIsMethodPickerOpen(true)}
          />
          <SettingsRow
            icon="refresh"
            title={t("profile.retake_quiz")}
            showChevron
            isLast
            onPress={() => setIsRetakeConfirmOpen(true)}
          />
        </SettingsSection>

        <SettingsSection title={t("achievements.title")}>
          <SettingsRow
            icon="trophy"
            title={t("achievements.view_all")}
            subtitle={t("achievements.collected", ACHIEVEMENT_PREVIEW_SUMMARY)}
            showChevron
            isLast
            onPress={() => router.push("/achievements")}
          />
        </SettingsSection>

        <SettingsSection title={t("profile.account.title")}>
          {isGoogleConnected ? (
            <SettingsRow
              icon="logOut"
              title={t("profile.account.disconnect_google")}
              isDanger
              isLast
              onPress={() => setIsDisconnectOpen(true)}
            />
          ) : (
            <SettingsRow
              icon="logIn"
              title={t("login.cta_connect")}
              subtitle={t("profile.account.connect_google_desc")}
              accessibilityLabel={t("login.cta_connect")}
              showChevron
              isLast
              onPress={openLogin}
            />
          )}
        </SettingsSection>
      </SettingsContainer>

      <DisconnectGoogleDialog isOpen={isDisconnectOpen} onOpenChange={setIsDisconnectOpen} />
      <QuizMethodPickerSheet
        isOpen={isMethodPickerOpen}
        onOpenChange={setIsMethodPickerOpen}
        selectedPersonaId={personaId}
        recommendedPersonaId={DEFAULT_REVEAL_PERSONA}
        onApply={setThemePersona}
        onRetakeQuiz={retakeQuiz}
      />
      <QuizRetakeConfirmDialog
        isOpen={isRetakeConfirmOpen}
        onOpenChange={setIsRetakeConfirmOpen}
        onConfirm={retakeQuiz}
      />
    </BodyWrapper>
  );
}
