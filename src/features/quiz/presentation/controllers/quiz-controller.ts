import { quizUseCases } from "@/core/di/quiz";
import {
  profileSession,
  type SessionProfile,
} from "@/features/auth/presentation/services/profile-session";
import {
  AuthenticationException,
  ConfigurationException,
  ValidationException,
} from "@/core/errors";
import { isBudgetingPersonaId, type BudgetingPersonaId } from "@/shared/types/budgeting-persona";
import { useQuizStore, type QuizAttempt } from "../store/quiz-store";

export function matchesQuizProfile(attempt: QuizAttempt, profile: SessionProfile | null): boolean {
  return attempt.profileId === profile?.id && (attempt.mode === "retake") === profile.onboarded;
}

export function getActiveQuizAttempt(): QuizAttempt | null {
  const attempt = useQuizStore.getState().attempt;
  return attempt && matchesQuizProfile(attempt, profileSession.getProfile()) ? attempt : null;
}

export function startQuiz(): void {
  const profile = profileSession.getProfile();
  if (!profile) throw new AuthenticationException("local-profile-required");
  useQuizStore.setState({
    attempt: {
      profileId: profile.id,
      mode: profile.onboarded ? "retake" : "onboarding",
      config: quizUseCases.loadConfig(),
      currentIndex: 0,
      answers: {},
      result: null,
      selectedPersonaId: null,
    },
  });
}

export function selectQuizAnswer(questionId: string, value: string): void {
  const attempt = getActiveQuizAttempt();
  const question = attempt?.config.questions[attempt.currentIndex];
  if (!attempt || attempt.result || question?.id !== questionId) return;
  if (!isBudgetingPersonaId(value) || !question.optionOrder.includes(value)) {
    throw new ValidationException("invalid-quiz-answer");
  }
  useQuizStore.setState({
    attempt: { ...attempt, answers: { ...attempt.answers, [questionId]: value } },
  });
}

export function previousQuizQuestion(expectedIndex: number): boolean {
  const attempt = getActiveQuizAttempt();
  if (!attempt || attempt.result || attempt.currentIndex !== expectedIndex || expectedIndex === 0)
    return false;
  useQuizStore.setState({ attempt: { ...attempt, currentIndex: expectedIndex - 1 } });
  return true;
}

export function advanceQuiz(expectedIndex: number): "ignored" | "next" | "completed" {
  const attempt = getActiveQuizAttempt();
  if (!attempt || attempt.result || attempt.currentIndex !== expectedIndex) return "ignored";
  const question = attempt.config.questions[expectedIndex];
  if (!question) throw new ConfigurationException("invalid-quiz-config");
  if (!attempt.answers[question.id]) throw new ValidationException("quiz-incomplete");

  if (expectedIndex < attempt.config.questions.length - 1) {
    useQuizStore.setState({ attempt: { ...attempt, currentIndex: expectedIndex + 1 } });
    return "next";
  }

  const result = quizUseCases.calculateResult(attempt.config, attempt.answers);
  useQuizStore.setState({
    attempt: { ...attempt, result, selectedPersonaId: result.recommendedPersonaId },
  });
  return "completed";
}

export function selectQuizMethod(method: BudgetingPersonaId): void {
  const attempt = getActiveQuizAttempt();
  if (!attempt?.result) throw new ValidationException("quiz-session-missing");
  if (!isBudgetingPersonaId(method)) throw new ValidationException("invalid-quiz-method");
  useQuizStore.setState({ attempt: { ...attempt, selectedPersonaId: method } });
}
