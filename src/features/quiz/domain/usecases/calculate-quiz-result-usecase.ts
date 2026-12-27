import { ConfigurationException, ValidationException } from "@/core/errors";
import { BUDGETING_METHOD_ORDER, type BudgetingPersonaId } from "@/shared/types/budgeting-persona";
import type { QuizAnswers } from "../entities/quiz-answer-entity";
import { validateQuizConfig, type QuizConfigEntity } from "../entities/quiz-config-entity";
import type { QuizResultEntity } from "../entities/quiz-result-entity";

export function calculateQuizResult(
  config: QuizConfigEntity,
  answers: QuizAnswers
): QuizResultEntity {
  validateQuizConfig(config);
  if (Object.keys(answers).length !== config.questions.length) {
    throw new ValidationException("quiz-incomplete");
  }

  const scores = Object.fromEntries(BUDGETING_METHOD_ORDER.map((method) => [method, 0])) as Record<
    BudgetingPersonaId,
    number
  >;
  for (const question of config.questions) {
    const answer = answers[question.id];
    if (!Object.hasOwn(answers, question.id) || !answer || !question.optionOrder.includes(answer)) {
      throw new ValidationException("invalid-quiz-answer");
    }
    scores[answer] += 1;
  }

  const maxScore = Math.max(...Object.values(scores));
  for (const questionId of config.tieBreakOrder) {
    const answer = answers[questionId];
    if (answer && scores[answer] === maxScore) {
      return { quizVersion: config.version, recommendedPersonaId: answer, scores };
    }
  }
  throw new ConfigurationException("invalid-quiz-config");
}
