import assert from "node:assert/strict";
import { test } from "node:test";
import { createDisconnectGoogleUseCase } from "@/features/auth/domain/usecases/disconnect-google-usecase";
import { createUseCaseFixture, googleIdentity, localProfile } from "./usecase-fixture";

test("disconnectGoogle unlinks the local profile", async () => {
  const { profiles, setProfile } = createUseCaseFixture();
  const disconnectGoogle = createDisconnectGoogleUseCase(profiles);
  const linked = { ...localProfile, firebaseUid: googleIdentity.uid };
  setProfile(linked);

  const unlinked = await disconnectGoogle(linked);

  assert.equal(unlinked.firebaseUid, null);
  assert.equal(profiles.disconnectGoogle.mock.callCount(), 1);
});
