import { ConflictException, ValidationException } from "@/core/errors";
import type { BudgetingPersonaId } from "@/shared/types/budgeting-persona";
import type { QuizSetupSelection } from "@/features/quiz/domain/entities/quiz-setup-selection-entity";
import type { OnboardingProfile } from "../entities/onboarding-session-entity";
import { isCurrentBudgetSelection } from "./validate-budget-setup-access-usecase";

export interface CompleteBudgetSetupInput extends QuizSetupSelection {
  readonly income: number;
  readonly allocations: readonly number[];
  readonly cash: number;
}

interface CompleteBudgetSetupDependencies {
  getProfile: () => OnboardingProfile | null;
  getQuizSelection: (profileId: string | undefined) => QuizSetupSelection | null;
  saveInitialSetup: (
    profileId: string,
    methodId: BudgetingPersonaId,
    income: number,
    allocations: readonly number[],
    cash: number
  ) => Promise<string>;
  completeOnboarding: (profileId: string) => Promise<void>;
}

export function createCompleteBudgetSetupUseCase(dependencies: CompleteBudgetSetupDependencies) {
  return async (input: CompleteBudgetSetupInput): Promise<void> => {
    const profile = dependencies.getProfile();
    const selection = dependencies.getQuizSelection(profile?.id);
    if (!isCurrentBudgetSelection(profile, selection, input)) {
      throw new ValidationException("quiz-session-missing");
    }

    // Budget validates and commits the setup atomically. Auth publishes the committed profile.
    const owner = await dependencies.saveInitialSetup(
      input.profileId,
      input.methodId,
      input.income,
      input.allocations,
      input.cash
    );
    if (owner !== input.profileId || dependencies.getProfile()?.id !== input.profileId) {
      throw new ConflictException("active-profile-changed");
    }
    await dependencies.completeOnboarding(input.profileId);
  };
}
