import { useCallback, useRef, useState } from "react";
import { BackHandler } from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import { profileSession } from "@/features/auth/presentation/services/profile-session";
import { ValidationException } from "@/core/errors";
import type { BudgetingPersonaId } from "@/shared/types/budgeting-persona";
import { getActiveQuizAttempt, selectQuizMethod, startQuiz } from "../controllers/quiz-controller";
import { previewQuizTheme } from "../services/quiz-preview-theme";
import type { CompletedQuizAttempt } from "../store/quiz-store";
import { useQuizErrorToast } from "./useQuizErrorToast";

export function useQuizReveal(attempt: CompletedQuizAttempt) {
  const isRetake = attempt.mode === "retake";
  const router = useRouter();
  const showError = useQuizErrorToast();
  const [draft, setDraft] = useState<BudgetingPersonaId | null>(null);
  const [isMethodPickerOpen, setMethodPickerOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const transitioning = useRef(false);
  const displayedPersonaId = draft ?? attempt.selectedPersonaId;

  const handleBack = useCallback(() => {
    if (transitioning.current) return;
    transitioning.current = true;
    previewQuizTheme(null);
    router.dismissTo(isRetake ? "/profile" : "/quiz-intro");
  }, [isRetake, router]);

  useFocusEffect(
    useCallback(() => {
      transitioning.current = false;
      const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
        handleBack();
        return true;
      });
      return () => subscription.remove();
    }, [handleBack])
  );

  useFocusEffect(
    useCallback(() => {
      previewQuizTheme(displayedPersonaId);
    }, [displayedPersonaId])
  );

  const handleContinue = async () => {
    if (transitioning.current) return;
    if (getActiveQuizAttempt() !== attempt) {
      showError(new ValidationException("quiz-session-missing"), "save");
      return;
    }
    transitioning.current = true;
    if (attempt.mode === "onboarding") {
      router.push("/income-setup");
      return;
    }

    setSaving(true);
    try {
      await profileSession.saveMethod(attempt.profileId, attempt.selectedPersonaId);
      if (getActiveQuizAttempt() === attempt) router.dismissTo("/profile");
    } catch (error) {
      // Keep the selection and its preview together so the user can retry.
      if (getActiveQuizAttempt() === attempt) showError(error, "save");
      transitioning.current = false;
    } finally {
      setSaving(false);
    }
  };

  const handleRetakeQuiz = () => {
    if (transitioning.current || getActiveQuizAttempt() !== attempt) return;
    try {
      startQuiz();
      transitioning.current = true;
      previewQuizTheme(null);
    } catch (error) {
      showError(error, "start");
    }
  };

  const handleApply = (method: BudgetingPersonaId) => {
    if (transitioning.current || getActiveQuizAttempt() !== attempt) return;
    try {
      selectQuizMethod(method);
    } catch (error) {
      showError(error, "select-method");
    }
  };

  const handlePickerChange = (open: boolean) => {
    if (open && transitioning.current) return;
    setMethodPickerOpen(open);
    if (!open) setDraft(null);
  };

  return {
    displayedPersonaId,
    saving,
    isMethodPickerOpen,
    handlePickerChange,
    handlePreview: setDraft,
    handleApply,
    handleRetakeQuiz,
    handleContinue,
    handleBack,
  };
}
