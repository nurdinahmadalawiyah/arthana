import assert from "node:assert/strict";
import { after, mock, test } from "node:test";
import { inspector, sqlite } from "../../auth/data/sqlite-fixture";
import { createBudgetUseCases } from "@/features/budget/domain/usecases/budget-setup";
import { createCompleteOnboardingUseCase } from "@/features/auth/domain/usecases/complete-onboarding-usecase";
import { createCompleteBudgetSetupUseCase } from "@/features/onboarding/domain/usecases/complete-budget-setup-usecase";
import type { LocalProfileEntity } from "@/features/auth/domain/entities/local-profile-entity";

mock.module("expo-sqlite", { exports: sqlite });
mock.module(new URL("../../../src/core/logger/logger.ts", import.meta.url), {
  exports: { log: { info: () => {}, error: () => {} } },
});

const { localProfileRepositoryImpl: profiles } =
  await import("@/features/auth/data/repositories/local-profile-repository-impl");
const { budgetRepositoryImpl } =
  await import("@/features/budget/data/repositories/budget-repository-impl");

after(() => {
  if (inspector.isOpen) inspector.close();
});

test("Initial setup is atomic, derives Auth completion from SQLite and never overwrites existing data", async () => {
  const guest = await profiles.saveGuestProfile("Nara");
  let activeProfile: LocalProfileEntity = guest;
  const input = {
    profileId: guest.id,
    methodId: "fire_mode" as const,
    income: 1_000_001,
    allocations: [700_001, 200_000, 100_000],
    cash: 50_000,
  };
  const budget = createBudgetUseCases(budgetRepositoryImpl);
  const reloadProfile = createCompleteOnboardingUseCase(profiles);
  const complete = createCompleteBudgetSetupUseCase({
    getProfile: () => activeProfile,
    getQuizSelection: () => ({ profileId: input.profileId, methodId: input.methodId }),
    saveInitialSetup: budget.saveInitialSetup,
    completeOnboarding: async (profileId) => {
      activeProfile = await reloadProfile(profileId);
    },
  });
  assert.equal(guest.onboarded, false);

  inspector.exec(`CREATE TRIGGER reject_opening_cash BEFORE INSERT ON pockets
    BEGIN SELECT RAISE(ABORT, 'Forced setup failure'); END;`);
  try {
    await assert.rejects(complete(input));
  } finally {
    inspector.exec("DROP TRIGGER reject_opening_cash");
  }
  assert.equal(inspector.prepare("SELECT count(*) AS total FROM budget_periods").get()?.total, 0);
  assert.equal(inspector.prepare("SELECT count(*) AS total FROM budget_limits").get()?.total, 0);
  assert.equal((await profiles.getLocalProfile())?.methodId, null);
  assert.equal(activeProfile.onboarded, false);

  await complete(input);
  assert.equal(activeProfile.onboarded, true);
  assert.equal(activeProfile.methodId, input.methodId);
  assert.equal(activeProfile.id, guest.id);
  const period = inspector
    .prepare("SELECT user_id,method_id,planned_income_rp FROM budget_periods")
    .get();
  assert.equal(period?.user_id, guest.id);
  assert.equal(period?.method_id, input.methodId);
  assert.equal(period?.planned_income_rp, input.income);
  assert.deepEqual(await budget.loadBudgetAllocations(), {
    "saving-investing": 700_001,
    "essential-needs": 200_000,
    "lifestyle-wants": 100_000,
  });
  const cash = inspector
    .prepare("SELECT user_id,opening_balance_rp,balance_rp FROM pockets WHERE kind='cash'")
    .get();
  assert.equal(cash?.user_id, guest.id);
  assert.equal(cash?.opening_balance_rp, input.cash);
  assert.equal(cash?.balance_rp, input.cash);
  assert.deepEqual(inspector.prepare("PRAGMA foreign_key_check").all(), []);

  await assert.rejects(complete(input), { code: "quiz-session-missing" });
  await assert.rejects(budget.saveInitialSetup(guest.id, input.methodId, 200, [100, 60, 40], 0), {
    code: "budget-already-initialized",
  });
  assert.deepEqual(
    inspector.prepare("SELECT user_id,method_id,planned_income_rp FROM budget_periods").get(),
    period
  );
  assert.deepEqual(
    inspector
      .prepare("SELECT user_id,opening_balance_rp,balance_rp FROM pockets WHERE kind='cash'")
      .get(),
    cash
  );
});
