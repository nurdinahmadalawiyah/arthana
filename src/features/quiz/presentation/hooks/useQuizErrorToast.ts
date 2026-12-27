import { useCallback } from "react";
import { useTranslation } from "react-i18next";
import { profileSession } from "@/features/auth/presentation/services/profile-session";
import { toFailure } from "@/core/errors";
import { useArthanaToast } from "@/shared/components/ui";
import { getQuizErrorMessageKey, type QuizErrorContext } from "../utils/quiz-error-message";

export function useQuizErrorToast() {
  const { t } = useTranslation();
  const { show } = useArthanaToast();
  return useCallback(
    (error: unknown, context: QuizErrorContext) => {
      if (profileSession.isBlocked()) return;
      const failure = toFailure(error);
      show({
        id: `quiz-${context}-${failure.code}`,
        variant: failure.code === "session-operation-in-progress" ? "warning" : "danger",
        title: t(getQuizErrorMessageKey(failure, context)),
      });
    },
    [show, t]
  );
}
