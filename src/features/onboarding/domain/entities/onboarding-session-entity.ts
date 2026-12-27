import type { LocalProfileEntity } from "@/features/auth/domain/entities/local-profile-entity";
import type { QuizSetupSelection } from "@/features/quiz/domain/entities/quiz-setup-selection-entity";

export type OnboardingProfile = Readonly<Pick<LocalProfileEntity, "id" | "onboarded" | "methodId">>;

export type BudgetSetupAccess =
  | { status: "signed-out" | "complete" | "quiz-required"; selection: null }
  | { status: "ready"; selection: QuizSetupSelection };
