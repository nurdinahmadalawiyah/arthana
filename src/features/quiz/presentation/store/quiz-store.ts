import { create } from "zustand";
import type { BudgetingPersonaId } from "@/shared/types/budgeting-persona";
import type { QuizAnswers } from "../../domain/entities/quiz-answer-entity";
import type { QuizConfigEntity } from "../../domain/entities/quiz-config-entity";
import type { QuizResultEntity } from "../../domain/entities/quiz-result-entity";
import type { QuizSetupSelection } from "../../domain/entities/quiz-setup-selection-entity";

interface QuizProgress {
  readonly profileId: string;
  readonly mode: "onboarding" | "retake";
  readonly config: QuizConfigEntity;
  readonly currentIndex: number;
  readonly answers: QuizAnswers;
}

export interface CompletedQuizAttempt extends QuizProgress {
  readonly result: QuizResultEntity;
  readonly selectedPersonaId: BudgetingPersonaId;
}

export type QuizAttempt =
  | (QuizProgress & { readonly result: null; readonly selectedPersonaId: null })
  | CompletedQuizAttempt;

interface QuizState {
  attempt: QuizAttempt | null;
}

export function selectQuizSetupSelection(
  { attempt }: QuizState,
  profileId: string | undefined
): QuizSetupSelection | null {
  if (!attempt?.result || attempt.mode !== "onboarding" || attempt.profileId !== profileId)
    return null;
  return { profileId, methodId: attempt.selectedPersonaId };
}

export const useQuizStore = create<QuizState>(() => ({ attempt: null }));

export function clearQuizAttempt(): void {
  useQuizStore.setState({ attempt: null });
}
