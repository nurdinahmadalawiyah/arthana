import assert from "node:assert/strict";
import { test } from "node:test";
import type { OnboardingProfile } from "@/features/onboarding/domain/entities/onboarding-session-entity";
import {
  isCurrentBudgetSelection,
  resolveBudgetSetupAccess,
} from "@/features/onboarding/domain/usecases/validate-budget-setup-access-usecase";

const guest: OnboardingProfile = { id: "profile-1", onboarded: false, methodId: null };
const selection = { profileId: guest.id, methodId: "sinking_fund" } as const;
const complete = { ...guest, onboarded: true, methodId: selection.methodId };

test("Setup redirects a signed-out session before inspecting quiz selection", () => {
  assert.deepEqual(resolveBudgetSetupAccess(null, selection), {
    status: "signed-out",
    selection: null,
  });
});

test("A new profile needs a completed quiz owned by that profile", () => {
  assert.deepEqual(resolveBudgetSetupAccess(guest, null), {
    status: "quiz-required",
    selection: null,
  });
  assert.deepEqual(resolveBudgetSetupAccess(guest, { ...selection, profileId: "other" }), {
    status: "quiz-required",
    selection: null,
  });
  assert.deepEqual(resolveBudgetSetupAccess(guest, selection), { status: "ready", selection });
});

test("Completed profiles cannot reopen the setup flow", () => {
  for (const candidate of [null, selection]) {
    assert.deepEqual(resolveBudgetSetupAccess(complete, candidate), {
      status: "complete",
      selection: null,
    });
  }
});

test("Cash confirmation may finish only the same committed session and method", () => {
  assert.deepEqual(resolveBudgetSetupAccess(complete, selection, true), {
    status: "ready",
    selection,
  });
  for (const candidate of [
    null,
    { ...selection, methodId: "kakeibo" as const },
    { ...selection, profileId: "other" },
  ]) {
    assert.deepEqual(resolveBudgetSetupAccess(complete, candidate, true), {
      status: "complete",
      selection: null,
    });
  }
});

test("Only a current uncommitted choice is eligible to save", () => {
  assert.equal(isCurrentBudgetSelection(guest, selection, selection), true);
  assert.equal(isCurrentBudgetSelection(complete, selection, selection), false);
  assert.equal(
    isCurrentBudgetSelection(guest, selection, { ...selection, methodId: "fire_mode" }),
    false
  );
  assert.equal(
    isCurrentBudgetSelection(guest, selection, { ...selection, profileId: "elsewhere" }),
    false
  );
});
