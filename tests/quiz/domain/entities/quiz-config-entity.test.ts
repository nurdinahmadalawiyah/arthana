import assert from "node:assert/strict";
import { test } from "node:test";
import { ConfigurationException } from "@/core/errors";
import {
  validateQuizConfig,
  type QuizConfigEntity,
} from "@/features/quiz/domain/entities/quiz-config-entity";
import type { BudgetingPersonaId } from "@/shared/types/budgeting-persona";
import { methods, quizConfig } from "../quiz-fixture";

test("A complete versioned question configuration is valid", () => {
  assert.doesNotThrow(() => validateQuizConfig(quizConfig));
});

const [first, ...remainingQuestions] = quizConfig.questions;
const invalidConfigs: Record<string, QuizConfigEntity> = {
  "zero version": { ...quizConfig, version: 0 },
  "fractional version": { ...quizConfig, version: 1.5 },
  "no questions": { ...quizConfig, questions: [], tieBreakOrder: [] },
  "duplicate question IDs": { ...quizConfig, questions: [first, first, ...remainingQuestions] },
  "blank question ID": { ...quizConfig, questions: [{ ...first, id: " " }, ...remainingQuestions] },
  "missing option": {
    ...quizConfig,
    questions: [{ ...first, optionOrder: methods.slice(1) }, ...remainingQuestions],
  },
  "duplicate option": {
    ...quizConfig,
    questions: [
      { ...first, optionOrder: [methods[1], ...methods.slice(1)] },
      ...remainingQuestions,
    ],
  },
  "unknown method": {
    ...quizConfig,
    questions: [
      { ...first, optionOrder: ["unknown" as BudgetingPersonaId, ...methods.slice(1)] },
      ...remainingQuestions,
    ],
  },
  "incomplete tie-break order": { ...quizConfig, tieBreakOrder: ["q1", "q2"] },
  "duplicate tie-break question": { ...quizConfig, tieBreakOrder: ["q1", "q2", "q3", "q4", "q4"] },
  "unknown tie-break question": { ...quizConfig, tieBreakOrder: ["q1", "q2", "q3", "q4", "other"] },
};

for (const [label, config] of Object.entries(invalidConfigs)) {
  test(`Quiz configuration rejects ${label}`, () => {
    assert.throws(() => validateQuizConfig(config), {
      constructor: ConfigurationException,
      code: "invalid-quiz-config",
    });
  });
}
