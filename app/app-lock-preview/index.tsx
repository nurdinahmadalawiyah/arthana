import { useCallback } from "react";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { AppLockPreviewScreen } from "@/features/security/presentation/screens/AppLockPreviewScreen";

export default function AppLockPreviewRoute() {
  const { from } = useLocalSearchParams<{ from?: string }>();
  const router = useRouter();
  const { t } = useTranslation();
  const fromWelcome = from === "welcome";
  const continueToQuiz = useCallback(() => router.replace("/quiz-intro"), [router]);

  return (
    <AppLockPreviewScreen
      backAccessibilityLabel={t(
        fromWelcome ? "security.app_lock.back_to_welcome" : "security.app_lock.back_to_settings"
      )}
      onBack={() => {
        if (router.canGoBack()) router.back();
        else router.replace(fromWelcome ? "/welcome" : "/settings");
      }}
      onPinComplete={fromWelcome ? continueToQuiz : undefined}
      showForgotPin={fromWelcome}
    />
  );
}
