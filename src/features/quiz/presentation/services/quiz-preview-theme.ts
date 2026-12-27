import { profileSession } from "@/features/auth/presentation/services/profile-session";
import { applyPersonaAccentTheme, restoreProfilePersona } from "@/core/theme/profile-persona";
import type { BudgetingPersonaId } from "@/shared/types/budgeting-persona";
import { clearQuizAttempt, useQuizStore } from "../store/quiz-store";

export function previewQuizTheme(personaId: BudgetingPersonaId | null): void {
  if (personaId) applyPersonaAccentTheme(personaId);
  else restoreProfilePersona(profileSession.getProfile()?.methodId ?? null);
}

export function discardQuizAttempt(): void {
  const attempt = useQuizStore.getState().attempt;
  if (!attempt) return;
  clearQuizAttempt();
  if (attempt.result) previewQuizTheme(null);
}
