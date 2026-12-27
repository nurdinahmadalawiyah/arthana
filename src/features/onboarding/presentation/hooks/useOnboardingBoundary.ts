import { useEffect } from "react";
import { useSegments } from "expo-router";
import { profileSession } from "@/features/auth/presentation/services/profile-session";
import { quizSession } from "@/features/quiz/presentation/services/quiz-session";

export function useOnboardingBoundary() {
  const [group, step] = useSegments();

  useEffect(() => {
    if (
      group !== "(onboarding)" ||
      step === "welcome" ||
      step === "auth" ||
      step === "setup-complete"
    ) {
      quizSession.discardAttempt();
    }
  }, [group, step]);

  // Clear even when React batches a sign-out and a new sign-in into one render.
  useEffect(() => profileSession.subscribeToIdentityChanges(quizSession.clearAttempt), []);
}
