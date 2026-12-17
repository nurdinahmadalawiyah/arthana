import { useEffect } from "react";
import { Text, View } from "react-native";
import { useTranslation } from "react-i18next";
import type { AppFailure } from "@/core/errors";
import { ArthanaButton, useArthanaToast } from "@/shared/components/ui";
import { continueAsGuest, initializeSession } from "../controllers/session-controller";
import { useSessionStore } from "../store/session-store";
import { getAuthErrorMessageKey } from "../utils/auth-error-message";
import { useAuthErrorToast } from "../hooks/useAuthErrorToast";

export function SessionErrorScreen({ failure }: { failure: AppFailure }) {
  const { t } = useTranslation();
  const busy = useSessionStore((state) => state.busy);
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
    <View className="flex-1 justify-center gap-4 bg-background px-6">
      <Text className="text-center text-foreground">{t("login.session_error")}</Text>
      <ArthanaButton
        isDisabled={busy}
        onPress={() => void initializeSession().catch(showAuthError)}
      >
        {t("login.retry")}
      </ArthanaButton>
      <ArthanaButton
        variant="tertiary"
        isDisabled={busy}
        onPress={() => void continueAsGuest().catch(showAuthError)}
      >
        {t("login.cta_guest")}
      </ArthanaButton>
    </View>
  );
}
