import assert from "node:assert/strict";
import { mock, test } from "node:test";
import { createLoadQuizConfigUseCase } from "@/features/quiz/domain/usecases/load-quiz-config-usecase";
import { quizConfig } from "../quiz-fixture";

test("Loading the quiz returns the repository configuration", () => {
  const repository = { getConfig: mock.fn(() => quizConfig) };
  const load = createLoadQuizConfigUseCase(repository);
  assert.equal(load(), quizConfig);
  assert.equal(repository.getConfig.mock.callCount(), 1);
});

test("Loading the quiz rejects an invalid repository configuration", () => {
  const load = createLoadQuizConfigUseCase({ getConfig: () => ({ ...quizConfig, version: 0 }) });
  assert.throws(load, { code: "invalid-quiz-config" });
});
