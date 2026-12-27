import { profileSession } from "@/features/auth/presentation/services/profile-session";
import { quizSession } from "@/features/quiz/presentation/services/quiz-session";
import { createCompleteBudgetSetupUseCase } from "@/features/onboarding/domain/usecases/complete-budget-setup-usecase";
import { budgetUseCases } from "./finance";

export const onboardingUseCases = {
  completeBudgetSetup: createCompleteBudgetSetupUseCase({
    getProfile: profileSession.getProfile,
    getQuizSelection: quizSession.getSetupSelection,
    saveInitialSetup: budgetUseCases.saveInitialSetup,
    completeOnboarding: profileSession.completeOnboarding,
  }),
};
