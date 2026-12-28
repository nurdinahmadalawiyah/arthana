import assert from "node:assert/strict";
import { beforeEach, mock, test } from "node:test";
import type { LocalProfileEntity } from "@/features/auth/domain/entities/local-profile-entity";
import { useSessionStore } from "@/features/auth/presentation/store/session-store";
import { clearQuizAttempt, useQuizStore } from "@/features/quiz/presentation/store/quiz-store";
import type { BudgetingPersonaId } from "@/shared/types/budgeting-persona";

const sourceRoot = new URL("../../../../src/", import.meta.url);
const saveMethod = mock.fn(async () => {});
const completeOnboarding = mock.fn(async () => {});
const applyPersonaAccentTheme = mock.fn();
const restoreProfilePersona = mock.fn();

mock.module(new URL("features/auth/presentation/controllers/session-controller.ts", sourceRoot), {
  exports: {
    setActiveMethod: saveMethod,
    completeOnboardingSession: completeOnboarding,
    updateGreetingName: mock.fn(async () => {}),
  },
});
mock.module(new URL("core/theme/profile-persona.ts", sourceRoot), {
  exports: { applyPersonaAccentTheme, restoreProfilePersona },
});

const {
  startQuiz,
  getActiveQuizAttempt,
  advanceQuiz,
  selectQuizAnswer,
  previousQuizQuestion,
  selectQuizMethod,
} = await import("@/features/quiz/presentation/controllers/quiz-controller");
const { profileSession } = await import("@/features/auth/presentation/services/profile-session");
const { quizSession } = await import("@/features/quiz/presentation/services/quiz-session");
const { isCurrentBudgetSelection } =
  await import("@/features/onboarding/domain/usecases/validate-budget-setup-access-usecase");
function isCurrentSelection(expected: Parameters<typeof isCurrentBudgetSelection>[2]) {
  const profile = profileSession.getProfile();
  return isCurrentBudgetSelection(profile, quizSession.getSetupSelection(profile?.id), expected);
}
const { discardQuizAttempt, previewQuizTheme } =
  await import("@/features/quiz/presentation/services/quiz-preview-theme");

const guestProfile: LocalProfileEntity = {
  id: "profile-1",
  displayName: "Nara",
  methodId: null,
  onboarded: false,
  firebaseUid: null,
  useGoogleGreetingName: false,
};

const retakeProfile: LocalProfileEntity = {
  ...guestProfile,
  methodId: "kakeibo",
  onboarded: true,
};

function setProfile(profile: LocalProfileEntity | null) {
  useSessionStore.setState({ local: { status: "ready", profile } });
}

function activeAttempt() {
  const attempt = getActiveQuizAttempt();
  assert.ok(attempt);
  return attempt;
}

function completeQuiz(method: BudgetingPersonaId = "zero_based") {
  const { questions } = activeAttempt().config;
  for (const [index, question] of questions.entries()) {
    selectQuizAnswer(question.id, method);
    assert.equal(advanceQuiz(index), index === questions.length - 1 ? "completed" : "next");
  }
  const attempt = activeAttempt();
  assert.ok(attempt.result);
  return attempt;
}

beforeEach(() => {
  clearQuizAttempt();
  useSessionStore.setState(useSessionStore.getInitialState(), true);
  saveMethod.mock.resetCalls();
  completeOnboarding.mock.resetCalls();
  applyPersonaAccentTheme.mock.resetCalls();
  restoreProfilePersona.mock.resetCalls();
});

test("Quiz cannot start without a local profile", () => {
  assert.throws(startQuiz, { code: "local-profile-required" });
  assert.equal(useQuizStore.getState().attempt, null);
});

test("A new profile starts onboarding while a completed profile starts retake", () => {
  setProfile(guestProfile);
  startQuiz();
  assert.equal(activeAttempt().profileId, guestProfile.id);
  assert.equal(activeAttempt().mode, "onboarding");
  assert.equal(activeAttempt().currentIndex, 0);
  assert.deepEqual(activeAttempt().answers, {});
  assert.equal(activeAttempt().result, null);
  assert.equal(activeAttempt().selectedPersonaId, null);

  setProfile(retakeProfile);
  assert.equal(getActiveQuizAttempt(), null);
  startQuiz();
  assert.equal(activeAttempt().mode, "retake");
});

test("An unanswered question or invalid option cannot advance progress", () => {
  setProfile(guestProfile);
  startQuiz();
  const attempt = activeAttempt();
  assert.throws(() => advanceQuiz(0), { code: "quiz-incomplete" });
  assert.throws(() => selectQuizAnswer("q1", "invalid"), { code: "invalid-quiz-answer" });
  selectQuizAnswer("q2", "kakeibo");
  assert.equal(previousQuizQuestion(0), false);
  assert.equal(activeAttempt(), attempt);
});

test("Back navigation replaces a previous answer and stale taps cannot skip questions", () => {
  setProfile(guestProfile);
  startQuiz();
  selectQuizAnswer("q1", "kakeibo");
  assert.equal(advanceQuiz(0), "next");
  assert.equal(advanceQuiz(0), "ignored");
  assert.equal(activeAttempt().currentIndex, 1);
  assert.equal(previousQuizQuestion(0), false);
  assert.equal(previousQuizQuestion(1), true);
  selectQuizAnswer("q1", "fire_mode");
  assert.deepEqual(activeAttempt().answers, { q1: "fire_mode" });
  assert.equal(advanceQuiz(0), "next");
});

test("A method can only be selected after completing the quiz", () => {
  setProfile(guestProfile);
  startQuiz();
  assert.throws(() => selectQuizMethod("kakeibo"), { code: "quiz-session-missing" });
  const result = completeQuiz();
  assert.equal(result.result.recommendedPersonaId, "zero_based");
  assert.equal(result.selectedPersonaId, "zero_based");
  assert.throws(() => selectQuizMethod("invalid" as BudgetingPersonaId), {
    code: "invalid-quiz-method",
  });
  selectQuizMethod("kakeibo");
  assert.equal(activeAttempt().selectedPersonaId, "kakeibo");
  assert.equal(activeAttempt().result, result.result);
  assert.equal(advanceQuiz(4), "ignored");
  assert.equal(previousQuizQuestion(4), false);
  selectQuizAnswer("q5", "fire_mode");
  assert.deepEqual(activeAttempt().answers, result.answers);
  assert.equal(saveMethod.mock.callCount(), 0);
});

test("Starting again clears all previous answers, results and temporary selections", () => {
  setProfile(retakeProfile);
  startQuiz();
  completeQuiz();
  selectQuizMethod("sinking_fund");
  startQuiz();
  assert.deepEqual(activeAttempt().answers, {});
  assert.equal(activeAttempt().result, null);
  assert.equal(activeAttempt().selectedPersonaId, null);
  assert.equal(activeAttempt().currentIndex, 0);
  assert.equal(saveMethod.mock.callCount(), 0);
});

test("An attempt owned by a different or signed-out profile cannot be read or modified", () => {
  setProfile(guestProfile);
  startQuiz();
  const attempt = completeQuiz();

  for (const profile of [{ ...guestProfile, id: "profile-2" }, null]) {
    setProfile(profile);
    assert.equal(getActiveQuizAttempt(), null);
    assert.equal(advanceQuiz(4), "ignored");
    assert.equal(previousQuizQuestion(4), false);
    selectQuizAnswer("q5", "kakeibo");
    assert.throws(() => selectQuizMethod("fire_mode"), { code: "quiz-session-missing" });
    assert.equal(useQuizStore.getState().attempt, attempt);
  }
});

test("Budget setup accepts only the completed onboarding method for its active owner", () => {
  const selection = { profileId: guestProfile.id, methodId: "zero_based" } as const;
  setProfile(guestProfile);
  startQuiz();
  assert.equal(isCurrentSelection(selection), false);
  completeQuiz();
  assert.equal(isCurrentSelection(selection), true);
  assert.equal(isCurrentSelection({ ...selection, profileId: "profile-2" }), false);
  assert.equal(isCurrentSelection({ ...selection, methodId: "kakeibo" }), false);

  selectQuizMethod("fire_mode");
  assert.equal(isCurrentSelection(selection), false);
  const updated = { ...selection, methodId: "fire_mode" } as const;
  assert.equal(isCurrentSelection(updated), true);
  setProfile({ ...guestProfile, id: "profile-2" });
  assert.equal(isCurrentSelection(updated), false);

  setProfile({ ...retakeProfile, methodId: updated.methodId });
  assert.equal(isCurrentSelection(updated), false);
  startQuiz();
  completeQuiz("fire_mode");
  assert.equal(isCurrentSelection(updated), false);
  assert.equal(completeOnboarding.mock.callCount(), 0);
  assert.equal(saveMethod.mock.callCount(), 0);
});

test("Discarding a completed quiz restores the committed theme and never saves the preview", () => {
  setProfile(retakeProfile);
  startQuiz();
  completeQuiz("fire_mode");
  previewQuizTheme("fire_mode");
  assert.deepEqual(applyPersonaAccentTheme.mock.calls[0]?.arguments, ["fire_mode"]);
  discardQuizAttempt();
  assert.equal(useQuizStore.getState().attempt, null);
  assert.deepEqual(restoreProfilePersona.mock.calls[0]?.arguments, [retakeProfile.methodId]);
  assert.equal(saveMethod.mock.callCount(), 0);
  discardQuizAttempt();
  assert.equal(restoreProfilePersona.mock.callCount(), 1);
});
