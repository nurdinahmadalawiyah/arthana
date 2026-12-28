import assert from "node:assert/strict";
import { beforeEach, mock, test } from "node:test";
import { AuthenticationException, DatabaseException, StorageException } from "@/core/errors";
import type {
  GoogleIdentityEntity,
  GoogleIdentityObservation,
} from "@/features/auth/domain/entities/google-identity-entity";
import type { LocalProfileEntity } from "@/features/auth/domain/entities/local-profile-entity";
import type { GoogleAuthRepository } from "@/features/auth/domain/repositories/google-auth-repository";
import type { LocalProfileRepository } from "@/features/auth/domain/repositories/local-profile-repository";
import { createAuthUseCases } from "@/features/auth/domain/usecases";
import { MAX_GUEST_NAME_LENGTH } from "@/features/auth/domain/usecases/continue-as-guest-usecase";
import {
  selectCanDisconnectGoogle,
  selectGoogleConnection,
  selectGoogleIdentity,
  useSessionStore,
} from "@/features/auth/presentation/store/session-store";

const sourceRoot = new URL("../../../../src/", import.meta.url);
const authUseCases: Partial<ReturnType<typeof createAuthUseCases>> = {};
const clearProfileCaches = mock.fn();
const hydrateProfile = mock.fn<
  (profile: LocalProfileEntity, resetCaches: boolean) => Promise<void>
>(async () => {});
const resetAppPreferences = mock.fn(async () => {});

mock.module(new URL("core/di/auth.ts", sourceRoot), { exports: { authUseCases } });
mock.module(new URL("core/logger/logger.ts", sourceRoot), {
  exports: { logException: () => {} },
});
mock.module(
  new URL("features/auth/presentation/services/session-profile-lifecycle.ts", sourceRoot),
  {
    exports: { clearProfileCaches, hydrateProfile, resetAppPreferences },
  }
);
mock.module(new URL("core/theme/profile-persona.ts", sourceRoot), {
  exports: { restoreProfilePersona: () => {} },
});

const session = await import("@/features/auth/presentation/controllers/session-controller");
const getState = useSessionStore.getState;

const localProfile: LocalProfileEntity = {
  id: "local-profile",
  displayName: "Nara",
  methodId: null,
  firebaseUid: null,
  useGoogleGreetingName: false,
  onboarded: false,
};
const googleIdentity: GoogleIdentityEntity = {
  uid: "google-user",
  displayName: "Google display name",
  email: "nara@example.test",
  photoUrl: null,
};
const linkedProfile = { ...localProfile, firebaseUid: googleIdentity.uid };

function createFixture() {
  let profile: LocalProfileEntity | null = null;
  let identity: GoogleIdentityEntity | null = null;
  let observer: ((observation: GoogleIdentityObservation) => void) | undefined;

  const profiles = {
    getLocalProfile: mock.fn(async () => profile),
    saveGuestProfile: mock.fn(async (displayName: string) => {
      profile = { ...localProfile, ...profile, displayName };
      return profile;
    }),
    updateGreetingName: mock.fn(async (id: string, nickname: string, googleUid: string | null) => {
      assert.ok(profile);
      assert.equal(profile.id, id);
      profile = {
        ...profile,
        displayName: googleUid === null ? nickname : profile.displayName,
        useGoogleGreetingName: googleUid !== null,
      };
      return profile;
    }),
    connectGoogle: mock.fn(async (firebaseUid: string, displayName: string | null) => {
      profile = {
        ...localProfile,
        ...profile,
        firebaseUid,
        displayName: profile?.displayName ?? displayName,
      };
      return profile;
    }),
    disconnectGoogle: mock.fn(async (id: string) => {
      assert.ok(profile);
      assert.equal(profile.id, id);
      profile = { ...profile, firebaseUid: null, useGoogleGreetingName: false };
      return profile;
    }),
    deleteLocalProfile: mock.fn(async (id: string) => {
      assert.equal(profile?.id, id);
      profile = null;
    }),
    setActiveMethod: mock.fn(async (methodId: string) => {
      assert.ok(profile);
      profile = { ...profile, methodId };
    }),
  } satisfies LocalProfileRepository;

  const google = {
    subscribe: mock.fn((listener: (observation: GoogleIdentityObservation) => void) => {
      observer = listener;
      return () => {
        observer = undefined;
      };
    }),
    getCurrentIdentity: mock.fn(async () => identity),
    signIn: mock.fn(async () => identity),
    signOut: mock.fn(async () => {
      identity = null;
    }),
  } satisfies GoogleAuthRepository;

  return {
    profiles,
    google,
    clearPreferences: mock.fn(async () => {}),
    setProfile(next: LocalProfileEntity) {
      profile = next;
    },
    setIdentity(next: GoogleIdentityEntity) {
      identity = next;
    },
    publishObservation(observation: GoogleIdentityObservation) {
      assert.ok(observer, "Session must subscribe before an identity can be observed.");
      observer(observation);
    },
  };
}

let fixture: ReturnType<typeof createFixture>;

beforeEach(() => {
  fixture = createFixture();
  Object.assign(authUseCases, createAuthUseCases(fixture));
  useSessionStore.setState(useSessionStore.getInitialState(), true);
  clearProfileCaches.mock.resetCalls();
  hydrateProfile.mock.resetCalls();
  resetAppPreferences.mock.resetCalls();
});

test("Guest trims the name and hydrates the profile after dismissal", async () => {
  const saved = Promise.withResolvers<void>();
  const dismissal = Promise.withResolvers<void>();
  const initialLocal = getState().local;
  const creation = session.continueAsGuest("  Nara  ", () => {
    saved.resolve();
    return dismissal.promise;
  });

  await saved.promise;
  try {
    assert.deepEqual(fixture.profiles.saveGuestProfile.mock.calls[0]?.arguments, ["Nara"]);
    assert.deepEqual(getState().local, initialLocal);
    assert.equal(hydrateProfile.mock.callCount(), 0);
    assert.equal(getState().operation, "continue-as-guest");
  } finally {
    dismissal.resolve();
    await creation;
  }
  assert.deepEqual(getState().local, { status: "ready", profile: localProfile });
  assert.deepEqual(hydrateProfile.mock.calls[0]?.arguments, [localProfile, true]);
  assert.equal(getState().operation, null);
});

test("Guest rejects blank and oversized names without a write", async () => {
  for (const name of ["  \n ", "a".repeat(MAX_GUEST_NAME_LENGTH + 1)]) {
    await assert.rejects(session.continueAsGuest(name), { code: "guest-name-invalid" });
  }
  assert.equal(fixture.profiles.saveGuestProfile.mock.callCount(), 0);
  assert.equal(getState().operation, null);
});

test("Restoration publishes SQLite data before Google responds and gates identity by UID", async () => {
  fixture.setProfile(linkedProfile);
  await session.initializeSession();

  assert.deepEqual(getState().local, { status: "ready", profile: linkedProfile });
  assert.equal(selectGoogleConnection(getState()), "checking");
  fixture.publishObservation({ status: "unavailable" });
  assert.equal(selectGoogleConnection(getState()), "unavailable");
  fixture.publishObservation({
    status: "available",
    identity: { ...googleIdentity, uid: "other" },
  });
  assert.equal(selectGoogleConnection(getState()), "reconnect-required");
  assert.equal(selectGoogleIdentity(getState()), null);
  fixture.publishObservation({ status: "available", identity: googleIdentity });
  assert.equal(selectGoogleConnection(getState()), "connected");
  assert.deepEqual(selectGoogleIdentity(getState()), googleIdentity);
  assert.deepEqual(getState().local.profile, linkedProfile);
  assert.equal(fixture.profiles.disconnectGoogle.mock.callCount(), 0);
});

test("A failed profile read puts the session in recovery", async () => {
  fixture.profiles.getLocalProfile.mock.mockImplementationOnce(async () => {
    throw new DatabaseException("profile-database-failed");
  });

  await session.initializeSession();

  assert.deepEqual(getState().local, {
    status: "error",
    profile: null,
    failure: { kind: "database", code: "profile-database-failed" },
  });
  assert.equal(clearProfileCaches.mock.callCount(), 1);
  assert.equal(fixture.google.subscribe.mock.callCount(), 0);
  assert.equal(getState().operation, null);
});

test("Concurrent restoration is shared and blocks a second auth operation", async () => {
  const read = Promise.withResolvers<LocalProfileEntity | null>();
  fixture.profiles.getLocalProfile.mock.mockImplementationOnce(() => read.promise);
  const restoration = session.initializeSession();

  try {
    assert.equal(session.initializeSession(), restoration);
    await assert.rejects(session.continueAsGuest("Nara"), {
      code: "session-operation-in-progress",
    });
    assert.equal(fixture.profiles.getLocalProfile.mock.callCount(), 1);
    assert.equal(fixture.profiles.saveGuestProfile.mock.callCount(), 0);
  } finally {
    read.resolve(null);
    await restoration;
  }
  assert.equal(getState().operation, null);
});

test("Cancelling the Google account picker leaves the profile untouched", async (t) => {
  fixture.setProfile(localProfile);
  await session.initializeSession();
  const confirm = t.mock.fn(async () => true);

  assert.equal(await session.loginWithGoogle(confirm, new AbortController().signal), false);
  assert.deepEqual(getState().local.profile, localProfile);
  assert.equal(confirm.mock.callCount(), 0);
  assert.equal(fixture.profiles.connectGoogle.mock.callCount(), 0);
});

test("Declining confirmation or aborting before the link signs out of Google", async (t) => {
  fixture.setProfile(localProfile);
  await session.initializeSession();
  fixture.setIdentity(googleIdentity);

  assert.equal(
    await session.loginWithGoogle(async () => false, new AbortController().signal),
    false
  );

  fixture.setIdentity(googleIdentity);
  const abort = new AbortController();
  const confirm = t.mock.fn(async () => {
    abort.abort();
    return true;
  });
  assert.equal(await session.loginWithGoogle(confirm, abort.signal), false);
  assert.deepEqual(confirm.mock.calls[0]?.arguments, [googleIdentity]);
  assert.equal(fixture.google.signOut.mock.callCount(), 2);
  assert.equal(fixture.profiles.connectGoogle.mock.callCount(), 0);
  assert.deepEqual(getState().local.profile, localProfile);
});

test("Linking a confirmed Google identity retains the local profile and workspace", async (t) => {
  fixture.setProfile(localProfile);
  await session.initializeSession();
  fixture.setIdentity(googleIdentity);
  const confirm = t.mock.fn(async () => true);

  assert.equal(await session.loginWithGoogle(confirm, new AbortController().signal), true);

  assert.deepEqual(confirm.mock.calls[0]?.arguments, [googleIdentity]);
  assert.deepEqual(fixture.profiles.connectGoogle.mock.calls[0]?.arguments, [
    googleIdentity.uid,
    googleIdentity.displayName,
  ]);
  assert.deepEqual(getState().local.profile, linkedProfile);
  assert.deepEqual(selectGoogleIdentity(getState()), googleIdentity);
  assert.equal(hydrateProfile.mock.callCount(), 1);
});

test("A changed Google identity is rejected before writing the link", async () => {
  fixture.setProfile(localProfile);
  await session.initializeSession();
  fixture.setIdentity(googleIdentity);
  fixture.google.getCurrentIdentity.mock.mockImplementationOnce(async () => ({
    ...googleIdentity,
    uid: "other",
  }));

  await assert.rejects(
    session.loginWithGoogle(async () => true, new AbortController().signal),
    {
      code: "google-identity-mismatch",
    }
  );

  assert.equal(fixture.profiles.connectGoogle.mock.callCount(), 0);
  assert.equal(fixture.google.signOut.mock.callCount(), 1);
  assert.deepEqual(getState().local.profile, localProfile);
});

test("A different account cannot replace a stored Google link", async (t) => {
  fixture.setProfile(linkedProfile);
  await session.initializeSession();
  fixture.setIdentity({ ...googleIdentity, uid: "other" });
  const confirm = t.mock.fn(async () => true);

  await assert.rejects(session.loginWithGoogle(confirm, new AbortController().signal), {
    code: "profile-already-linked",
  });

  assert.equal(confirm.mock.callCount(), 0);
  assert.equal(fixture.profiles.connectGoogle.mock.callCount(), 0);
  assert.equal(fixture.google.signOut.mock.callCount(), 1);
  assert.deepEqual(getState().local.profile, linkedProfile);
});

test("Disconnect keeps local data and lets native sign-out retry without unlinking twice", async () => {
  fixture.setProfile(linkedProfile);
  await session.initializeSession();
  fixture.publishObservation({ status: "available", identity: googleIdentity });
  fixture.google.signOut.mock.mockImplementationOnce(async () => {
    throw new AuthenticationException("native-sign-out-failed");
  });

  await assert.rejects(session.disconnectGoogle(), { code: "google-local-disconnected" });
  assert.deepEqual(getState().local.profile, localProfile);
  assert.equal(getState().cleanupPending, true);
  assert.equal(selectGoogleIdentity(getState()), null);
  assert.equal(selectCanDisconnectGoogle(getState()), true);
  assert.equal(clearProfileCaches.mock.callCount(), 0);

  await session.disconnectGoogle();
  assert.equal(fixture.profiles.disconnectGoogle.mock.callCount(), 1);
  assert.equal(fixture.google.signOut.mock.callCount(), 2);
  assert.equal(getState().cleanupPending, false);
  assert.equal(selectCanDisconnectGoogle(getState()), false);
});

test("Completing onboarding updates the session from stored setup", async () => {
  fixture.setProfile(localProfile);
  await session.initializeSession();
  const completed = { ...localProfile, methodId: "method", onboarded: true };
  fixture.setProfile(completed);

  await session.completeOnboardingSession(localProfile.id);

  assert.deepEqual(getState().local.profile, completed);
  assert.deepEqual(hydrateProfile.mock.calls[1]?.arguments, [completed, false]);
});

test("Completing onboarding refuses an expected owner different from the active profile", async () => {
  fixture.setProfile(localProfile);
  await session.initializeSession();
  const before = getState().local;
  await assert.rejects(session.completeOnboardingSession("stale-profile"), {
    code: "active-profile-changed",
  });
  assert.deepEqual(getState().local, before);
  assert.equal(hydrateProfile.mock.callCount(), 1);
});

test("Reset rejects invalid confirmation before touching either storage", async () => {
  fixture.setProfile(localProfile);
  await session.initializeSession();

  for (const confirmation of ["", "reset", "RESET "]) {
    await assert.rejects(session.resetLocalData(confirmation), {
      code: "invalid-reset-confirmation",
    });
  }

  assert.equal(fixture.clearPreferences.mock.callCount(), 0);
  assert.equal(fixture.profiles.deleteLocalProfile.mock.callCount(), 0);
  assert.deepEqual(getState().local.profile, localProfile);
});

test("Reset keeps the profile available when preferences could not be cleared", async () => {
  fixture.setProfile(localProfile);
  await session.initializeSession();
  fixture.clearPreferences.mock.mockImplementationOnce(async () => {
    throw new StorageException("clear-app-preferences-failed");
  });

  await assert.rejects(session.resetLocalData("RESET"), { code: "clear-app-preferences-failed" });

  assert.equal(fixture.profiles.deleteLocalProfile.mock.callCount(), 0);
  assert.equal(clearProfileCaches.mock.callCount(), 0);
  assert.deepEqual(getState().local.profile, localProfile);
  assert.equal(getState().operation, null);
});

test("Reset clears the session after the local delete even if Google sign-out fails", async () => {
  fixture.setProfile(linkedProfile);
  await session.initializeSession();
  fixture.publishObservation({ status: "available", identity: googleIdentity });
  fixture.google.signOut.mock.mockImplementationOnce(async () => {
    throw new AuthenticationException("native-sign-out-failed");
  });

  assert.deepEqual(await session.resetLocalData("RESET"), { googleSessionCleared: false });

  assert.deepEqual(fixture.profiles.deleteLocalProfile.mock.calls[0]?.arguments, [localProfile.id]);
  assert.equal(await fixture.profiles.getLocalProfile(), null);
  assert.equal(clearProfileCaches.mock.callCount(), 1);
  assert.equal(resetAppPreferences.mock.callCount(), 1);
  assert.deepEqual(getState().local, { status: "ready", profile: null });
  assert.equal(selectGoogleIdentity(getState()), null);
  assert.equal(getState().cleanupPending, true);
});
