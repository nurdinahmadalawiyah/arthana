import assert from "node:assert/strict";
import { test } from "node:test";
import {
  createSignInWithGoogleUseCase,
  requiresGoogleLinkConfirmation,
} from "@/features/auth/domain/usecases/sign-in-with-google-usecase";
import { createUseCaseFixture, googleIdentity, localProfile } from "./usecase-fixture";

test("connectGoogle rejects a changed Google identity before writing the link", async () => {
  const { profiles, google, setProfile, setIdentity } = createUseCaseFixture();
  const connectGoogle = createSignInWithGoogleUseCase(profiles, google);
  setProfile(localProfile);
  setIdentity({ ...googleIdentity, uid: "switched-user" });

  await assert.rejects(connectGoogle(googleIdentity, new AbortController().signal), {
    code: "google-identity-mismatch",
  });
  assert.equal(profiles.connectGoogle.mock.callCount(), 0);
});

test("requiresGoogleLinkConfirmation rejects a different account when a Google link already exists", () => {
  const otherIdentity = { ...googleIdentity, uid: "other-user" };

  assert.throws(
    () =>
      requiresGoogleLinkConfirmation(
        { ...localProfile, firebaseUid: googleIdentity.uid },
        otherIdentity
      ),
    { code: "profile-already-linked" }
  );
});

test("connectGoogle links the confirmed Google identity when valid", async () => {
  const { profiles, google, setProfile, setIdentity } = createUseCaseFixture();
  const connectGoogle = createSignInWithGoogleUseCase(profiles, google);
  setProfile(localProfile);
  setIdentity(googleIdentity);

  const linked = await connectGoogle(googleIdentity, new AbortController().signal);

  assert.equal(linked?.firebaseUid, googleIdentity.uid);
  assert.equal(profiles.connectGoogle.mock.callCount(), 1);
});
