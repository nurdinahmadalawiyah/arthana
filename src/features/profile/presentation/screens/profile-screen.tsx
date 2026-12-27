import { ProfileIdentity } from "../components/ProfileIdentity";
import { useState } from "react";
import { Text, View } from "react-native";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { profileSession } from "@/features/auth/presentation/services/profile-session";
import { useAuthErrorToast } from "@/features/auth/presentation/hooks/useAuthErrorToast";
import { useGreetingNameEditor } from "@/features/auth/presentation/hooks/useGreetingNameEditor";
import { GreetingNameSheet } from "@/features/auth/presentation/components/GreetingNameSheet";
import { ACHIEVEMENT_PREVIEW_SUMMARY } from "@/features/achievements/presentation/achievement-preview";
import {
  selectCanDisconnectGoogle,
  useSessionStore,
  selectHasGoogleLink,
  selectGoogleConnection,
  selectGoogleEmail,
  selectGooglePhoto,
} from "@/features/auth/presentation/session-api";
import { DisconnectGoogleDialog } from "@/features/auth/presentation/components/DisconnectGoogleDialog";
import { previewQuizTheme } from "@/features/quiz/presentation/services/quiz-preview-theme";
import { QuizMethodPickerSheet } from "@/features/quiz/presentation/components/QuizMethodPickerSheet";
import { QuizRetakeConfirmDialog } from "@/features/quiz/presentation/components/QuizRetakeConfirmDialog";
import { useProfilePersona } from "@/shared/hooks/useProfilePersona";
import { AppBarWrapper, BodyWrapper, SettingsContainer } from "@/shared/components/layout";
import {
  ArthanaIconButton,
  ArthanaSurface,
  SettingsRow,
  SettingsSection,
} from "@/shared/components/ui";
import { ArthanaCatMascot, profilePose } from "@/shared/components/ui/ArthanaCatMascot";

export function ProfileScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const showAuthError = useAuthErrorToast();
  const personaId = useProfilePersona();
  const nameEditor = useGreetingNameEditor();
  const { profileId, isGoogleConnected, displayName } = nameEditor;
  const hasGoogleLink = useSessionStore(selectHasGoogleLink);
  const canDisconnectGoogle = useSessionStore(selectCanDisconnectGoogle);
  const googleConnection = useSessionStore(selectGoogleConnection);
  const googleEmail = useSessionStore(selectGoogleEmail);
  const [isDisconnectOpen, setIsDisconnectOpen] = useState(false);
  const [isMethodPickerOpen, setIsMethodPickerOpen] = useState(false);
  const [isRetakeConfirmOpen, setIsRetakeConfirmOpen] = useState(false);
  const methodSaving = useSessionStore((state) => state.operation === "set-active-method");
  const photoUrl = useSessionStore(selectGooglePhoto);
  const userName =
    displayName || t(isGoogleConnected ? "dashboard.google_name" : "dashboard.guest_name");
  const accountLabel = isGoogleConnected
    ? "profile.account.google_label"
    : googleConnection === "checking"
      ? "profile.account.checking_label"
      : googleConnection === "unavailable"
        ? "profile.account.unavailable_label"
        : hasGoogleLink
          ? "profile.account.reconnect_label"
          : "profile.account.guest_label";
  const personaKey = `quiz.reveal.personas.${personaId}`;
  const openLogin = () => router.push({ pathname: "/auth", params: { from: "profile" } });
  const retakeQuiz = () => router.push("/quiz-intro");

  return (
    <BodyWrapper
      scrollable
      withScrollShadow
      header={
        <AppBarWrapper title={t("profile.title")} backAccessibilityLabel={t("profile.back_a11y")} />
      }
    >
      <SettingsContainer>
        <ArthanaSurface className="p-4">
          <ProfileIdentity
            photoUrl={photoUrl}
            fallback={
              <Text className="text-[21px] font-bold text-accent">{userName.charAt(0)}</Text>
            }
            title={userName}
            subtitle={t(accountLabel)}
            detail={googleEmail}
            trailing={
              <ArthanaIconButton
                icon="edit"
                variant="surface"
                size="md"
                iconSize={18}
                accessibilityLabel={t("dashboard.greeting_name.title")}
                disabled={!nameEditor.canEdit}
                onPress={nameEditor.open}
              />
            }
          />
        </ArthanaSurface>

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
            onPress={() => {
              if (!methodSaving) setIsMethodPickerOpen(true);
            }}
          />
          <SettingsRow
            icon="refresh"
            title={t("profile.retake_quiz")}
            showChevron
            isLast
            onPress={() => {
              if (!methodSaving) setIsRetakeConfirmOpen(true);
            }}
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
          {!isGoogleConnected && (
            <SettingsRow
              icon="logIn"
              title={t(hasGoogleLink ? "login.cta_reconnect" : "login.cta_connect")}
              subtitle={t(
                hasGoogleLink
                  ? "profile.account.reconnect_google_desc"
                  : "profile.account.connect_google_desc"
              )}
              showChevron
              isLast={!canDisconnectGoogle}
              onPress={openLogin}
            />
          )}
          {canDisconnectGoogle && (
            <SettingsRow
              icon="logOut"
              title={t("profile.account.disconnect_google")}
              isDanger
              isLast
              onPress={() => setIsDisconnectOpen(true)}
            />
          )}
        </SettingsSection>
      </SettingsContainer>

      <GreetingNameSheet {...nameEditor.sheetProps} />
      <DisconnectGoogleDialog isOpen={isDisconnectOpen} onOpenChange={setIsDisconnectOpen} />
      <QuizMethodPickerSheet
        isRetake
        onPreviewChange={previewQuizTheme}
        isOpen={isMethodPickerOpen}
        onOpenChange={setIsMethodPickerOpen}
        selectedPersonaId={personaId}
        onApply={(method) => {
          if (profileId)
            void profileSession
              .saveMethod(profileId, method)
              .catch((error) => showAuthError(error));
        }}
        onRetakeQuiz={retakeQuiz}
      />
      <QuizRetakeConfirmDialog
        isRetake
        isOpen={isRetakeConfirmOpen}
        onOpenChange={setIsRetakeConfirmOpen}
        onConfirm={retakeQuiz}
      />
    </BodyWrapper>
  );
}
