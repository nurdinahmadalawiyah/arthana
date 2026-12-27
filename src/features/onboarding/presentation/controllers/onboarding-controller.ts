import { onboardingUseCases } from "@/core/di/onboarding";
import { toFailure } from "@/core/errors";
import { logException } from "@/core/logger/logger";
import { profileSession } from "@/features/auth/presentation/services/profile-session";
import type { QuizSetupSelection } from "@/features/quiz/domain/entities/quiz-setup-selection-entity";
import { parseAllocationParam, parseRupiahParam } from "../utils/budget-setup-params";

interface BudgetSetupSubmission extends QuizSetupSelection {
  income: unknown;
  allocation: unknown;
  cash: number;
}

type RecoveryRoute = "/welcome" | "/quiz-intro" | "/(tabs)/dashboard";

type BudgetSetupOutcome =
  | { status: "saved" | "blocked" }
  | { status: "warning"; messageKey: string; redirect?: RecoveryRoute }
  | { status: "error"; messageKey: string };

function recoveryRoute(): RecoveryRoute {
  const profile = profileSession.getProfile();
  if (!profile) return "/welcome";
  return profile.onboarded ? "/(tabs)/dashboard" : "/quiz-intro";
}

export async function submitBudgetSetup(input: BudgetSetupSubmission): Promise<BudgetSetupOutcome> {
  try {
    await onboardingUseCases.completeBudgetSetup({
      profileId: input.profileId,
      methodId: input.methodId,
      income: parseRupiahParam(input.income),
      allocations: parseAllocationParam(input.allocation),
      cash: input.cash,
    });
    return { status: "saved" };
  } catch (error) {
    if (profileSession.isBlocked()) return { status: "blocked" };
    const { code } = toFailure(error);
    if (code === "invalid-budget-setup") {
      return { status: "warning", messageKey: "login.setup_invalid" };
    }
    if (code === "quiz-session-missing" || code === "active-profile-changed") {
      return { status: "warning", messageKey: "quiz.errors.session", redirect: recoveryRoute() };
    }
    logException("[Onboarding] save-initial-setup", error);
    return {
      status: "error",
      messageKey:
        code === "budget-already-initialized" ? "quiz.errors.existing_budget" : "login.setup_error",
    };
  }
}
