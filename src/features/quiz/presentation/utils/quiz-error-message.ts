import type { AppFailure } from "@/core/errors";

export type QuizErrorContext = "start" | "answer" | "select-method" | "save";

export function getQuizErrorMessageKey(failure: AppFailure, context: QuizErrorContext) {
  switch (failure.code) {
    case "quiz-incomplete":
    case "invalid-quiz-answer":
      return "quiz.errors.answer";
    case "invalid-quiz-method":
      return "quiz.errors.method";
    case "quiz-session-missing":
    case "active-profile-changed":
      return "quiz.errors.session";
    case "session-operation-in-progress":
      return "login.operation_in_progress";
  }
  if (failure.kind === "authentication") return "quiz.errors.session";
  if (failure.kind === "configuration") return "quiz.errors.config";
  switch (context) {
    case "start":
      return "quiz.errors.start";
    case "answer":
      return "quiz.errors.answer";
    case "select-method":
      return "quiz.errors.method";
    case "save":
      return "quiz.errors.save";
  }
}
