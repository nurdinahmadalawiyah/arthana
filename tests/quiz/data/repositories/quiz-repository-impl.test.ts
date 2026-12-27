import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { quizUseCases } from "@/core/di/quiz";
import { LOCAL_QUIZ_CONFIG } from "@/features/quiz/data/datasources/local-quiz-datasource";
import { quizRepositoryImpl } from "@/features/quiz/data/repositories/quiz-repository-impl";
import type { QuizAnswers } from "@/features/quiz/domain/entities/quiz-answer-entity";
import { BUDGETING_METHOD_ORDER } from "@/shared/types/budgeting-persona";

test("The local repository and composition root expose the published quiz without native storage", () => {
  assert.equal(quizRepositoryImpl.getConfig(), LOCAL_QUIZ_CONFIG);
  assert.equal(quizUseCases.loadConfig(), LOCAL_QUIZ_CONFIG);
  assert.deepEqual(
    LOCAL_QUIZ_CONFIG.questions.map(({ id }) => id),
    ["q1", "q2", "q3", "q4", "q5"]
  );
  assert.deepEqual(LOCAL_QUIZ_CONFIG.tieBreakOrder, ["q3", "q4", "q5", "q1", "q2"]);
});

test("All 3,125 published answer combinations follow scoring and tie-break rules", () => {
  const config = quizUseCases.loadConfig();
  const combinations = config.questions.reduce<QuizAnswers[]>(
    (answers, question) =>
      answers.flatMap((previous) =>
        question.optionOrder.map((method) => ({ ...previous, [question.id]: method }))
      ),
    [{}]
  );

  assert.equal(combinations.length, 3125);
  for (const answers of combinations) {
    const result = quizUseCases.calculateResult(config, answers);
    const counts = BUDGETING_METHOD_ORDER.map(
      (method) => Object.values(answers).filter((answer) => answer === method).length
    );
    const leaders = BUDGETING_METHOD_ORDER.filter(
      (_, index) => counts[index] === Math.max(...counts)
    );
    const preferred = ["q3", "q4", "q5", "q1", "q2"]
      .map((id) => answers[id])
      .find((method) => method && leaders.includes(method));

    assert.equal(result.quizVersion, config.version);
    assert.equal(result.recommendedPersonaId, preferred, JSON.stringify(answers));
    assert.deepEqual(
      result.scores,
      Object.fromEntries(BUDGETING_METHOD_ORDER.map((method, index) => [method, counts[index]]))
    );
  }
});

function hasText(locale: unknown, key: string): boolean {
  let value = locale;
  for (const segment of key.split(".")) {
    if (!value || typeof value !== "object" || !Object.hasOwn(value, segment)) return false;
    value = (value as Record<string, unknown>)[segment];
  }
  return typeof value === "string" && value.trim().length > 0;
}

for (const language of ["id", "en"]) {
  test(`The published quiz has complete ${language} question, option and persona copy`, () => {
    const file = new URL(`../../../../src/core/i18n/locales/${language}.json`, import.meta.url);
    const locale: unknown = JSON.parse(readFileSync(file, "utf8"));

    for (const question of quizUseCases.loadConfig().questions) {
      const base = `quiz.questions.${question.id}`;
      for (const key of ["question", "subtitle"]) assert.ok(hasText(locale, `${base}.${key}`));
      for (const method of question.optionOrder) {
        for (const key of ["title", "desc"]) {
          const path = `${base}.options.${method}.${key}`;
          assert.ok(hasText(locale, path), path);
        }
      }
    }

    for (const method of BUDGETING_METHOD_ORDER) {
      const persona = `quiz.reveal.personas.${method}`;
      for (const key of [
        "name",
        "reason",
        "subtitle",
        "metrics.m1.value",
        "metrics.m1.label",
        "metrics.m2.value",
        "metrics.m2.label",
        "metrics.m3.value",
        "metrics.m3.label",
      ]) {
        assert.ok(hasText(locale, `${persona}.${key}`), `${persona}.${key}`);
      }
      for (const key of ["title", "desc"]) {
        const path = `quiz.reveal.method_picker.methods.${method}.${key}`;
        assert.ok(hasText(locale, path), path);
      }
    }
  });
}
