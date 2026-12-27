import { ConfigurationException } from "@/core/errors";
import { BUDGETING_METHOD_ORDER, isBudgetingPersonaId } from "@/shared/types/budgeting-persona";
import type { QuizQuestionEntity } from "./quiz-question-entity";

export interface QuizConfigEntity {
  readonly version: number;
  readonly questions: readonly QuizQuestionEntity[];
  readonly tieBreakOrder: readonly string[];
}

export function validateQuizConfig(config: QuizConfigEntity): void {
  const ids = new Set(config.questions.map((question) => question.id));
  if (
    !Number.isSafeInteger(config.version) ||
    config.version < 1 ||
    ids.size === 0 ||
    ids.size !== config.questions.length ||
    config.questions.some(
      (question) =>
        !question.id.trim() ||
        question.optionOrder.length !== BUDGETING_METHOD_ORDER.length ||
        new Set(question.optionOrder).size !== BUDGETING_METHOD_ORDER.length ||
        !question.optionOrder.every(isBudgetingPersonaId)
    ) ||
    config.tieBreakOrder.length !== ids.size ||
    new Set(config.tieBreakOrder).size !== ids.size ||
    !config.tieBreakOrder.every((id) => ids.has(id))
  ) {
    throw new ConfigurationException("invalid-quiz-config");
  }
}
