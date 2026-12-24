import assert from "node:assert/strict";
import { test } from "node:test";
import { StorageException } from "@/core/errors";
import {
  createResetLocalDataUseCase,
  RESET_CONFIRMATION_WORD,
} from "@/features/auth/domain/usecases/reset-local-data-usecase";
import { createUseCaseFixture, localProfile } from "./usecase-fixture";

test("resetLocalData rejects invalid confirmation before touching either storage", async () => {
  const { profiles, clearPreferences, setProfile } = createUseCaseFixture();
  const resetLocalData = createResetLocalDataUseCase(profiles, clearPreferences);
  setProfile(localProfile);

  await assert.rejects(resetLocalData(localProfile.id, "wrong"), {
    code: "invalid-reset-confirmation",
  });
  assert.equal(clearPreferences.mock.callCount(), 0);
  assert.equal(profiles.deleteLocalProfile.mock.callCount(), 0);
});

test("resetLocalData keeps the profile available when preferences could not be cleared", async () => {
  const { profiles, clearPreferences, setProfile } = createUseCaseFixture();
  const resetLocalData = createResetLocalDataUseCase(profiles, clearPreferences);
  setProfile(localProfile);
  clearPreferences.mock.mockImplementationOnce(async () => {
    throw new StorageException("preferences-clear-failed");
  });

  await assert.rejects(resetLocalData(localProfile.id, RESET_CONFIRMATION_WORD), {
    code: "preferences-clear-failed",
  });
  assert.equal(profiles.deleteLocalProfile.mock.callCount(), 0);
});

test("resetLocalData deletes the local profile after clearing preferences", async () => {
  const { profiles, clearPreferences, setProfile } = createUseCaseFixture();
  const resetLocalData = createResetLocalDataUseCase(profiles, clearPreferences);
  setProfile(localProfile);

  await resetLocalData(localProfile.id, RESET_CONFIRMATION_WORD);

  assert.equal(clearPreferences.mock.callCount(), 1);
  assert.equal(profiles.deleteLocalProfile.mock.callCount(), 1);
});
