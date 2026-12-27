import assert from "node:assert/strict";
import { test } from "node:test";
import type { QuizAnswers } from "@/features/quiz/domain/entities/quiz-answer-entity";
import { calculateQuizResult } from "@/features/quiz/domain/usecases/calculate-quiz-result-usecase";
import type { BudgetingPersonaId } from "@/shared/types/budgeting-persona";
import { methods, quizConfig } from "../quiz-fixture";

const allKakeibo: QuizAnswers = Object.fromEntries(
  quizConfig.questions.map(({ id }) => [id, "kakeibo"])
);

for (const method of methods) {
  test(`Five answers for ${method} award all points to that method`, () => {
    const answers: QuizAnswers = Object.fromEntries(
      quizConfig.questions.map(({ id }) => [id, method])
    );
    const result = calculateQuizResult(quizConfig, answers);
    assert.equal(result.quizVersion, 7);
    assert.equal(result.recommendedPersonaId, method);
    assert.deepEqual(
      result.scores,
      Object.fromEntries(methods.map((candidate) => [candidate, candidate === method ? 5 : 0]))
    );
  });
}

test("A tie uses only tied leaders, skipping a lower score at Q3", () => {
  const answers: QuizAnswers = {
    q1: "kakeibo",
    q2: "sinking_fund",
    q3: "fire_mode",
    q4: "sinking_fund",
    q5: "kakeibo",
  };
  const result = calculateQuizResult(quizConfig, answers);
  assert.equal(result.recommendedPersonaId, "sinking_fund");
  assert.equal(result.scores.kakeibo, 2);
  assert.equal(result.scores.sinking_fund, 2);
  assert.equal(result.scores.fire_mode, 1);
  assert.equal(
    calculateQuizResult({ ...quizConfig, tieBreakOrder: ["q5", "q3", "q4", "q1", "q2"] }, answers)
      .recommendedPersonaId,
    "kakeibo"
  );
});

test("An incomplete or extra answer does not produce a result", () => {
  assert.throws(() => calculateQuizResult(quizConfig, { q1: "kakeibo" }), {
    code: "quiz-incomplete",
  });
  assert.throws(() => calculateQuizResult(quizConfig, { ...allKakeibo, extra: "kakeibo" }), {
    code: "quiz-incomplete",
  });
});

test("Unknown, missing and inherited answers are rejected even with five keys", () => {
  assert.throws(
    () => calculateQuizResult(quizConfig, { ...allKakeibo, q3: "unknown" as BudgetingPersonaId }),
    { code: "invalid-quiz-answer" }
  );
  const { q3, ...rest } = allKakeibo;
  assert.throws(() => calculateQuizResult(quizConfig, { ...rest, extra: q3 }), {
    code: "invalid-quiz-answer",
  });
  const inherited = Object.assign(Object.create({ q3 }), rest, { extra: "kakeibo" }) as QuizAnswers;
  assert.throws(() => calculateQuizResult(quizConfig, inherited), { code: "invalid-quiz-answer" });
});

test("Scoring rejects an invalid configuration and leaves inputs unchanged", () => {
  assert.throws(() => calculateQuizResult({ ...quizConfig, tieBreakOrder: [] }, allKakeibo), {
    code: "invalid-quiz-config",
  });
  const original = structuredClone(allKakeibo);
  const result = calculateQuizResult(quizConfig, Object.freeze(allKakeibo));
  assert.deepEqual(allKakeibo, original);
  assert.deepEqual(calculateQuizResult(quizConfig, allKakeibo), result);
});
