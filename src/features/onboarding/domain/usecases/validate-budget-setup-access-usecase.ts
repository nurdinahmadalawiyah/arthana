import type { QuizSetupSelection } from "@/features/quiz/domain/entities/quiz-setup-selection-entity";
import type { BudgetSetupAccess, OnboardingProfile } from "../entities/onboarding-session-entity";

export function resolveBudgetSetupAccess(
  profile: OnboardingProfile | null,
  selection: QuizSetupSelection | null,
  allowCommittedSession = false
): BudgetSetupAccess {
  if (!profile) return { status: "signed-out", selection: null };
  const ownedSelection = selection?.profileId === profile.id ? selection : null;

  // The cash screen may finish its transition after Auth publishes the committed method.
  if (
    profile.onboarded &&
    (!allowCommittedSession || profile.methodId !== ownedSelection?.methodId)
  ) {
    return { status: "complete", selection: null };
  }
  if (!ownedSelection) return { status: "quiz-required", selection: null };
  return { status: "ready", selection: ownedSelection };
}

export function isCurrentBudgetSelection(
  profile: OnboardingProfile | null,
  selection: QuizSetupSelection | null,
  expected: QuizSetupSelection
): boolean {
  const access = resolveBudgetSetupAccess(profile, selection);
  return (
    access.status === "ready" &&
    access.selection.profileId === expected.profileId &&
    access.selection.methodId === expected.methodId
  );
}
