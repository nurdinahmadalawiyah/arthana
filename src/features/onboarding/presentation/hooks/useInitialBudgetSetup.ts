import { useSessionProfile } from "@/features/auth/presentation/services/profile-session";
import { useQuizSetupSelection } from "@/features/quiz/presentation/services/quiz-session";
import { resolveBudgetSetupAccess } from "../../domain/usecases/validate-budget-setup-access-usecase";

export function useInitialBudgetSetup(allowCommittedSession: boolean) {
  const profile = useSessionProfile();
  const selection = useQuizSetupSelection(profile?.id);
  return resolveBudgetSetupAccess(profile, selection, allowCommittedSession);
}
