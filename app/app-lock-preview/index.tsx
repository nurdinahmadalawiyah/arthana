import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { AppLockPreviewScreen } from "@/features/security/presentation/screens/AppLockPreviewScreen";

export default function AppLockPreviewRoute() {
  const router = useRouter();
  const { t } = useTranslation();
  return (
    <AppLockPreviewScreen
      backAccessibilityLabel={t("security.app_lock.back_to_settings")}
      onBack={() => (router.canGoBack() ? router.back() : router.replace("/settings"))}
      showForgotPin={false}
    />
  );
}
