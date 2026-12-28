import { useEffect } from "react";
import { Text, View } from "react-native";
import { useTranslation } from "react-i18next";
import type { AppFailure } from "@/core/errors";
import { ArthanaButton, ArthanaCatMascot, useArthanaToast } from "@/shared/components/ui";
import { useResponsive } from "@/shared/hooks/useResponsive";
import { initializeSession } from "../controllers/session-controller";
import { useSessionStore, selectBusy } from "../store/session-store";
import { getAuthErrorMessageKey } from "../utils/auth-error-message";
import { useAuthErrorToast } from "../hooks/useAuthErrorToast";

export function SessionErrorScreen({ failure }: { failure: AppFailure }) {
  const { t } = useTranslation();
  const { isTabletLayout } = useResponsive();
  const busy = useSessionStore(selectBusy);
  const { show, hide } = useArthanaToast();
  const showAuthError = useAuthErrorToast();

  useEffect(() => {
    const id = show({
      id: "auth-session-recovery-error",
      variant: "danger",
      title: t(getAuthErrorMessageKey(failure, "session")),
    });
    return () => hide(id);
  }, [failure, show, hide, t]);

  return (
    <View className="flex-1 items-center justify-center bg-background px-6">
      <View className="w-full max-w-md items-center gap-4">
        <ArthanaCatMascot pose="pose_15_coba_lagi" size={isTabletLayout ? 208 : 176} />
        <Text className="text-center text-foreground">
          {t(getAuthErrorMessageKey(failure, "session"))}
        </Text>
        <ArthanaButton
          isDisabled={busy}
          onPress={() => void initializeSession().catch(showAuthError)}
        >
          {t("login.retry")}
        </ArthanaButton>
      </View>
    </View>
  );
}
