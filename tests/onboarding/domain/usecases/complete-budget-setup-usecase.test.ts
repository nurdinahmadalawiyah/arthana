import assert from "node:assert/strict";
import { mock, test } from "node:test";
import { DatabaseException, ConflictException } from "@/core/errors";
import { createBudgetUseCases } from "@/features/budget/domain/usecases/budget-setup";
import type { BudgetSetup } from "@/features/budget/domain/entities/budget-setup";
import type { QuizSetupSelection } from "@/features/quiz/domain/entities/quiz-setup-selection-entity";
import {
  createCompleteBudgetSetupUseCase,
  type CompleteBudgetSetupInput,
} from "@/features/onboarding/domain/usecases/complete-budget-setup-usecase";
import type { OnboardingProfile } from "@/features/onboarding/domain/entities/onboarding-session-entity";

const input: CompleteBudgetSetupInput = {
  profileId: "profile-1",
  methodId: "sinking_fund",
  income: 4_000_000,
  allocations: [2_200_000, 1_200_000, 600_000],
  cash: 0,
};

function fixture() {
  let profile: OnboardingProfile | null = { id: input.profileId, onboarded: false, methodId: null };
  let selection: QuizSetupSelection | null = {
    profileId: input.profileId,
    methodId: input.methodId,
  };
  const events: string[] = [];
  const saveSetup = mock.fn(async (setup: BudgetSetup) => {
    events.push("save");
    return setup.profileId;
  });
  const completeOnboarding = mock.fn(async (profileId: string) => {
    events.push("complete");
    assert.equal(profile?.id, profileId);
  });
  const budget = createBudgetUseCases({ saveSetup, loadBudgetAllocations: async () => ({}) });
  const complete = createCompleteBudgetSetupUseCase({
    getProfile: () => profile,
    getQuizSelection: () => selection,
    saveInitialSetup: budget.saveInitialSetup,
    completeOnboarding,
  });
  return {
    complete,
    events,
    saveSetup,
    completeOnboarding,
    setProfile: (value: OnboardingProfile | null) => {
      profile = value;
    },
    setSelection: (value: QuizSetupSelection | null) => {
      selection = value;
    },
  };
}

test("Budget commits the selected method and limits before Auth publishes completion", async () => {
  const f = fixture();
  await f.complete(input);
  assert.deepEqual(f.events, ["save", "complete"]);
  assert.deepEqual(f.saveSetup.mock.calls[0]?.arguments, [
    {
      profileId: input.profileId,
      method: input.methodId,
      income: input.income,
      cash: 0,
      limits: [
        { key: "essential-needs", amount: 2_200_000 },
        { key: "saving-investing", amount: 1_200_000 },
        { key: "lifestyle-wants", amount: 600_000 },
      ],
    },
  ]);
  assert.deepEqual(f.completeOnboarding.mock.calls[0]?.arguments, [input.profileId]);
});

test("Incomplete, replaced, or stale selections cannot write a budget", async () => {
  for (const selection of [
    null,
    { profileId: "other", methodId: input.methodId },
    { profileId: input.profileId, methodId: "kakeibo" as const },
  ]) {
    const f = fixture();
    f.setSelection(selection);
    await assert.rejects(f.complete(input), { code: "quiz-session-missing" });
    assert.deepEqual(f.events, []);
  }
});

test("Signed-out, switched or onboarded profiles cannot create a setup", async () => {
  for (const profile of [
    null,
    { id: "other", onboarded: false, methodId: null },
    {
      id: input.profileId,
      onboarded: true,
      methodId: input.methodId,
    },
  ]) {
    const f = fixture();
    f.setProfile(profile);
    await assert.rejects(f.complete(input), { code: "quiz-session-missing" });
    assert.deepEqual(f.events, []);
  }
});

test("Budget owns financial validation; invalid amounts never reach persistence", async () => {
  const f = fixture();
  for (const invalid of [
    { income: 0 },
    { income: Number.NaN },
    { allocations: [1, 2, 3] },
    { allocations: [-1, 1, input.income] },
    { cash: -1 },
    { cash: 0.5 },
    { allocations: [input.income, 0] },
    { cash: Number.MAX_SAFE_INTEGER + 1 },
  ]) {
    await assert.rejects(f.complete({ ...input, ...invalid }), { code: "invalid-budget-setup" });
  }
  assert.deepEqual(f.events, []);
});

test("Failed or duplicate budget commits do not publish onboarding; a failed write can retry", async () => {
  const f = fixture();
  f.saveSetup.mock.mockImplementationOnce(async () => {
    throw new DatabaseException("budget-database-failed");
  });
  await assert.rejects(f.complete(input), { code: "budget-database-failed" });
  assert.equal(f.completeOnboarding.mock.callCount(), 0);
  await f.complete(input);
  assert.deepEqual(f.events, ["save", "complete"]);
  f.saveSetup.mock.mockImplementationOnce(async () => {
    throw new ConflictException("budget-already-initialized");
  });
  await assert.rejects(f.complete(input), { code: "budget-already-initialized" });
  assert.equal(f.completeOnboarding.mock.callCount(), 1);
});

test("An identity change during the budget write cannot complete another profile", async () => {
  const f = fixture();
  const pending = Promise.withResolvers<string>();
  f.saveSetup.mock.mockImplementationOnce(() => pending.promise);
  const saving = f.complete(input);
  f.setProfile({ id: "other", onboarded: false, methodId: null });
  pending.resolve(input.profileId);
  await assert.rejects(saving, { code: "active-profile-changed" });
  assert.equal(f.completeOnboarding.mock.callCount(), 0);
});

test("Unexpected owner returned from persistence is rejected", async () => {
  const f = fixture();
  f.saveSetup.mock.mockImplementationOnce(async () => "other");
  await assert.rejects(f.complete(input), { code: "active-profile-changed" });
  assert.equal(f.completeOnboarding.mock.callCount(), 0);
});
