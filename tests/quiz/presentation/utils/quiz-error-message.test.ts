import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import type { AppFailure } from "@/core/errors";
import {
  getQuizErrorMessageKey,
  type QuizErrorContext,
} from "@/features/quiz/presentation/utils/quiz-error-message";

const contexts: readonly QuizErrorContext[] = ["start", "answer", "select-method", "save"];

const cases: [AppFailure, string][] = [
  [{ kind: "validation", code: "quiz-incomplete" }, "quiz.errors.answer"],
  [{ kind: "validation", code: "invalid-quiz-answer" }, "quiz.errors.answer"],
  [{ kind: "validation", code: "invalid-quiz-method" }, "quiz.errors.method"],
  [{ kind: "validation", code: "quiz-session-missing" }, "quiz.errors.session"],
  [{ kind: "conflict", code: "active-profile-changed" }, "quiz.errors.session"],
  [{ kind: "conflict", code: "session-operation-in-progress" }, "login.operation_in_progress"],
  [{ kind: "authentication", code: "local-profile-required" }, "quiz.errors.session"],
  [{ kind: "configuration", code: "invalid-quiz-config" }, "quiz.errors.config"],
];

test("Specific quiz failures retain their error message in every action context", () => {
  for (const [failure, key] of cases) {
    for (const context of contexts) assert.equal(getQuizErrorMessageKey(failure, context), key);
  }
});

test("Unrecognized failures use messages for the action that failed", () => {
  const failure: AppFailure = { kind: "unexpected", code: "unknown" };
  assert.deepEqual(
    contexts.map((context) => getQuizErrorMessageKey(failure, context)),
    ["quiz.errors.start", "quiz.errors.answer", "quiz.errors.method", "quiz.errors.save"]
  );
});

test("All quiz error message keys exist in both languages", () => {
  const keys = new Set([
    ...cases.map(([, key]) => key),
    ...contexts.map((context) =>
      getQuizErrorMessageKey({ kind: "unexpected", code: "unknown" }, context)
    ),
  ]);

  for (const language of ["id", "en"]) {
    const locale: unknown = JSON.parse(
      readFileSync(
        new URL(`../../../../src/core/i18n/locales/${language}.json`, import.meta.url),
        "utf8"
      )
    );
    for (const key of keys) {
      let value = locale;
      for (const segment of key.split(".")) {
        assert.ok(
          value && typeof value === "object" && Object.hasOwn(value, segment),
          `${language}: ${key}`
        );
        value = (value as Record<string, unknown>)[segment];
      }
      assert.ok(typeof value === "string" && value.trim().length > 0, `${language}: ${key}`);
    }
  }
});
