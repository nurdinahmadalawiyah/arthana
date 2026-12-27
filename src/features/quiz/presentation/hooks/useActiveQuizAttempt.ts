import { useSessionProfile } from "@/features/auth/presentation/services/profile-session";
import { matchesQuizProfile } from "../controllers/quiz-controller";
import { useQuizStore } from "../store/quiz-store";

export function useActiveQuizAttempt() {
  const profile = useSessionProfile();
  const attempt = useQuizStore((state) => state.attempt);
  return attempt && matchesQuizProfile(attempt, profile) ? attempt : null;
}
