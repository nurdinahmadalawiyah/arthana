import { useCallback } from "react";
import { useTranslation } from "react-i18next";
import { toFailure } from "@/core/errors";
import { useArthanaToast } from "@/shared/components/ui";
import { useSessionStore } from "../store/session-store";
import { getAuthErrorMessageKey } from "../utils/auth-error-message";

export function useAuthErrorToast() {
  const { t } = useTranslation();
  const { show } = useArthanaToast();

  return useCallback(
    (error: unknown, context: "google" | "session" = "session") => {
      // The recovery screen presents failures that already blocked the session.
      if (useSessionStore.getState().local.status === "error") return;
      const failure = toFailure(error);
      show({
        id: `auth-${failure.kind}-${failure.code}`,
        variant:
          failure.code === "google-local-disconnected" ||
          failure.code === "google-session-cleanup-failed"
            ? "warning"
            : "danger",
        title: t(getAuthErrorMessageKey(failure, context)),
      });
    },
    [show, t]
  );
}
