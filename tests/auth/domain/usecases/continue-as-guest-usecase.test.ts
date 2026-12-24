import assert from "node:assert/strict";
import { test } from "node:test";
import {
  createContinueAsGuestUseCase,
  MAX_GUEST_NAME_LENGTH,
} from "@/features/auth/domain/usecases/continue-as-guest-usecase";
import { createUseCaseFixture } from "./usecase-fixture";

test("continueAsGuest trims the name and saves the guest profile", async () => {
  const { profiles } = createUseCaseFixture();
  const continueAsGuest = createContinueAsGuestUseCase(profiles);

  const saved = await continueAsGuest("  Nara  ");

  assert.equal(saved.displayName, "Nara");
  assert.equal(profiles.saveGuestProfile.mock.callCount(), 1);
  assert.deepEqual(profiles.saveGuestProfile.mock.calls[0]?.arguments, ["Nara"]);
});

test("continueAsGuest rejects blank and oversized names without a write", async () => {
  const { profiles } = createUseCaseFixture();
  const continueAsGuest = createContinueAsGuestUseCase(profiles);

  await assert.rejects(continueAsGuest("   "), { code: "guest-name-invalid" });
  await assert.rejects(continueAsGuest("a".repeat(MAX_GUEST_NAME_LENGTH + 1)), {
    code: "guest-name-invalid",
  });
  assert.equal(profiles.saveGuestProfile.mock.callCount(), 0);
});
