import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { registerHooks } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";
import { toLocalProfileEntity } from "../src/features/auth/data/models/local-profile-model.ts";
import { toPendingAccountLinkEntity } from "../src/features/auth/data/models/pending-account-link-model.ts";
import {
  toGoogleIdentityEntity,
  toGoogleIdentityModel,
} from "../src/features/auth/data/models/google-identity-model.ts";
import { toSessionHintModel } from "../src/features/auth/data/models/session-hint-model.ts";

const sourceRoot = new URL("../src/", import.meta.url);
registerHooks({
  resolve(specifier, context, nextResolve) {
    const base = specifier.startsWith("@/")
      ? new URL(specifier.slice(2), sourceRoot)
      : specifier.startsWith(".") && context.parentURL?.startsWith(sourceRoot.href)
        ? new URL(specifier, context.parentURL)
        : null;
    if (base) {
      const path = fileURLToPath(base);
      for (const candidate of [`${path}.ts`, join(path, "index.ts")]) {
        if (existsSync(candidate)) return nextResolve(pathToFileURL(candidate).href, context);
      }
    }
    return nextResolve(specifier, context);
  },
});
const {
  AppException,
  ConflictException,
  DatabaseException,
  ServerException,
  UnexpectedException,
  ValidationException,
  normalizeException,
  toFailure,
  withException,
} = await import("../src/core/errors/index.ts");
const { getExceptionLogDetails } = await import("../src/core/logger/exception-log.ts");
const { mapGoogleAuthException } =
  await import("../src/features/auth/data/utils/google-auth-error.ts");
const { getAuthErrorMessageKey } =
  await import("../src/features/auth/presentation/utils/auth-error-message.ts");
const { createAuthUseCases } = await import("../src/features/auth/domain/usecases/index.ts");

const guest = {
  id: "guest-a",
  displayName: null,
  methodId: "kakeibo",
  firebaseUid: null,
  onboarded: true,
};
const identity = {
  uid: "firebase-a",
  displayName: "Arthana User",
  email: "example@example.test",
  photoUrl: "https://example.test/google-avatar.jpg",
};
const linked = { ...guest, displayName: identity.displayName, firebaseUid: identity.uid };

function fixture({
  profile = guest,
  mapped = null,
  pending = null,
  user = identity,
  guestProfile = guest,
} = {}) {
  const calls = [];
  const publications = [];
  let active = profile;
  let availableGuest = guestProfile;
  let pendingLink = pending;
  let localLink = mapped
    ? {
        ...linked,
        id: mapped,
        onboarded: mapped === guest.id,
        methodId: mapped === guest.id ? guest.methodId : null,
      }
    : profile?.firebaseUid
      ? profile
      : null;
  const activate = (uid, id, displayName) => {
    active = {
      ...(id === guest.id ? guest : { ...guest, onboarded: false, methodId: null }),
      id,
      firebaseUid: uid,
      displayName,
    };
    localLink = active;
    if (pendingLink?.uid === uid && pendingLink.userId === id) pendingLink = null;
    return active;
  };
  const profiles = {
    async getActiveProfile() {
      return active;
    },
    async getGuestProfile() {
      calls.push("guest-lookup");
      return availableGuest;
    },
    async resumeGuest(displayName) {
      calls.push("guest");
      active = { ...(availableGuest ?? guest), displayName };
      availableGuest = active;
      return active;
    },
    async clearLocalSession() {
      calls.push("clear");
      active = null;
    },
    async getPendingLink(uid) {
      return pendingLink?.uid === uid ? pendingLink : null;
    },
    async isPendingProfile(id) {
      return pendingLink?.userId === id;
    },
    async getLinkedProfile(uid) {
      calls.push("lookup");
      return localLink?.firebaseUid === uid ? localLink : null;
    },
    async linkGoogleProfile(uid, displayName, guestId) {
      calls.push("link");
      return activate(uid, guestId ?? "new-profile", displayName);
    },
    async resumeGoogleProfile(uid, id, displayName) {
      calls.push("resume");
      return activate(uid, id, displayName);
    },
    async setActiveMethod() {},
  };
  let nativeIdentity = profile?.firebaseUid ? user : null;
  const google = {
    subscribe() {
      return () => {};
    },
    async getCurrentIdentity() {
      return nativeIdentity;
    },
    async signIn() {
      calls.push("sign-in");
      nativeIdentity = user;
      return user;
    },
    async signOut() {
      calls.push("sign-out");
      nativeIdentity = null;
    },
  };
  const hints = {
    async save(profile) {
      calls.push(profile ? "hint" : "clear-hint");
    },
  };
  const output = {
    async publish(session, refresh) {
      publications.push({ session, refresh });
    },
    async suspendAccess() {
      publications.push({ session: { status: "loading", profile: null } });
    },
    async failAccess(failure) {
      publications.push({ session: { status: "error", profile: null, failure } });
    },
  };
  const useCases = createAuthUseCases({ profiles, google, hints });
  return {
    useCases,
    calls,
    publications,
    output,
    profiles,
    google,
    hints,
    current: () => ({ active, pendingLink }),
  };
}

const asGuest = { status: "guest", profile: guest };
const asGoogle = { status: "google", profile: linked, identity };

test("guest and matching offline Google sessions restore without network mapping", async () => {
  const a = fixture();
  await a.useCases.restore(null, a.output);
  assert.deepEqual(a.publications.at(-1).session, asGuest);
  assert.deepEqual(a.calls, ["hint"]);
  const b = fixture({ profile: linked });
  await b.useCases.restore(identity, b.output);
  assert.deepEqual(b.publications.at(-1).session, asGoogle);
  assert.deepEqual(b.calls, ["hint"]);
});

test("restoring a Google profile uses the current account photo and supports no photo", async () => {
  const f = fixture({ profile: linked });
  const changedIdentity = { ...identity, photoUrl: "https://example.test/new-avatar.jpg" };
  await f.useCases.restore(changedIdentity, f.output);
  assert.equal(f.publications.at(-1).session.identity.photoUrl, changedIdentity.photoUrl);
  await f.useCases.restore({ ...identity, photoUrl: null }, f.output);
  assert.equal(f.publications.at(-1).session.identity.photoUrl, null);
});

test("Google session with a different native UID cannot restore the local profile", async () => {
  const f = fixture({ profile: linked });
  await f.useCases.restore({ ...identity, uid: "firebase-b" }, f.output);
  assert.equal(f.publications.at(-1).session.status, "signed-out");
  assert.equal(f.current().active, null);
  assert.deepEqual(f.calls, ["sign-out", "clear", "clear-hint"]);
});

test("linking a new Google account keeps the existing guest UUID and onboarding", async () => {
  const f = fixture();
  const result = await f.useCases.loginWithGoogle(
    asGuest,
    async (kind) => {
      assert.equal(kind, "link");
      return true;
    },
    f.output
  );
  assert.equal(result, "linked");
  assert.deepEqual(f.publications.at(-1).session, asGoogle);
  assert.deepEqual(f.calls, ["sign-in", "lookup", "link", "hint"]);
});

test("cancelling a switch retains guest data and does not change account links", async () => {
  const f = fixture({ mapped: "another-profile" });
  const result = await f.useCases.loginWithGoogle(
    asGuest,
    async (kind) => {
      assert.equal(kind, "switch");
      return false;
    },
    f.output
  );
  assert.equal(result, "cancelled");
  assert.equal(f.current().active.id, guest.id);
  assert.deepEqual(f.calls, ["sign-in", "lookup", "sign-out"]);
  assert.equal(f.publications.length, 0);
});

test("confirmed switch closes the previous session before activating the mapped profile", async () => {
  const f = fixture({ mapped: "another-profile" });
  const result = await f.useCases.loginWithGoogle(asGuest, async () => true, f.output);
  assert.equal(result, "switched");
  assert.equal(f.publications[0].session.status, "loading");
  assert.equal(f.publications.at(-1).session.profile.id, "another-profile");
  assert.equal(f.publications.at(-1).session.profile.onboarded, false);
  assert.ok(!f.calls.includes("link"));
});

test("legacy pending link is recovered only for its matching UID", async () => {
  const f = fixture({ pending: { uid: identity.uid, userId: guest.id } });
  await f.useCases.restore(identity, f.output);
  assert.deepEqual(f.publications.at(-1).session, asGoogle);
  assert.equal(f.current().pendingLink, null);
  assert.deepEqual(f.calls, ["lookup", "resume", "hint"]);
});

test("a failed atomic local link leaves the guest session unchanged", async () => {
  const f = fixture();
  f.profiles.linkGoogleProfile = async () => {
    throw new DatabaseException("profile-database-failed");
  };
  await assert.rejects(
    f.useCases.loginWithGoogle(asGuest, async () => true, f.output),
    { kind: "database", code: "profile-database-failed" }
  );
  assert.equal(f.current().active, guest);
  assert.equal(f.current().pendingLink, null);
  assert.deepEqual(f.publications, []);
  assert.ok(f.calls.includes("sign-out"));
});

test("a native identity change during confirmation cannot bind the guest profile", async () => {
  const f = fixture();
  await assert.rejects(
    f.useCases.loginWithGoogle(
      asGuest,
      async () => {
        f.google.getCurrentIdentity = async () => ({ ...identity, uid: "firebase-other" });
        return true;
      },
      f.output
    ),
    { kind: "authentication", code: "google-identity-mismatch" }
  );
  assert.equal(f.current().active, guest);
  assert.ok(!f.calls.includes("link"));
});

test("a native identity change after local commit does not publish the Google profile", async () => {
  const f = fixture();
  let checks = 0;
  f.google.getCurrentIdentity = async () => (++checks === 1 ? identity : null);
  await assert.rejects(
    f.useCases.loginWithGoogle(asGuest, async () => true, f.output),
    { kind: "authentication", code: "google-identity-mismatch" }
  );
  assert.equal(f.current().active, null);
  assert.equal(f.publications.at(-1).session.status, "signed-out");
});

test("failure publishing a committed link clears active access", async () => {
  const f = fixture();
  f.hints.save = async (profile) => {
    if (profile) throw new Error("Unable to save hint");
  };
  await assert.rejects(f.useCases.loginWithGoogle(asGuest, async () => true, f.output));
  assert.equal(f.current().active, null);
  assert.equal(f.publications.at(-1).session.status, "signed-out");
});

test("legacy journal for another UID does not restore a guest profile", async () => {
  const f = fixture({ pending: { uid: "firebase-other", userId: guest.id } });
  await f.useCases.restore(identity, f.output);
  assert.equal(f.publications.at(-1).session.status, "signed-out");
  assert.equal(f.current().pendingLink.uid, "firebase-other");
});

test("Google from signed-out creates a local profile and reuses it on the next login", async () => {
  const f = fixture({ profile: null });
  const signedOut = { status: "signed-out", profile: null };
  await f.useCases.loginWithGoogle(
    signedOut,
    async () => assert.fail("No guest to confirm"),
    f.output
  );
  assert.equal(f.current().active.id, "new-profile");
  await f.useCases.logout(f.publications.at(-1).session, identity, f.output);
  await f.useCases.loginWithGoogle(
    signedOut,
    async () => assert.fail("No guest to confirm"),
    f.output
  );
  assert.equal(f.current().active.id, "new-profile");
  assert.equal(f.calls.filter((call) => call === "link").length, 1);
  assert.equal(f.calls.filter((call) => call === "resume").length, 1);
});

test("logout clears session pointer and onboarding refresh publishes the existing profile", async () => {
  const f = fixture({ profile: linked });
  await f.useCases.completeOnboarding(asGoogle, f.output);
  assert.equal(f.publications.at(-1).refresh, true);
  assert.deepEqual(f.publications.at(-1).session, asGoogle);
  await f.useCases.logout(asGoogle, identity, f.output);
  assert.equal(f.publications.at(-1).session.status, "signed-out");
  assert.equal(f.current().active, null);
  assert.ok(f.calls.includes("sign-out"));
});

test("local profile and pending link map SQLite columns to independent domain entities", () => {
  const model = {
    id: "guest-a",
    display_name: "Local",
    active_method_id: "kakeibo",
    firebase_uid: null,
    onboarded: 0,
  };
  assert.deepEqual(toLocalProfileEntity(model), {
    id: "guest-a",
    displayName: "Local",
    methodId: "kakeibo",
    firebaseUid: null,
    onboarded: false,
  });
  assert.equal(toLocalProfileEntity({ ...model, onboarded: 1 }).onboarded, true);
  assert.deepEqual(toPendingAccountLinkEntity({ user_id: "guest-a", firebase_uid: "firebase-a" }), {
    userId: "guest-a",
    uid: "firebase-a",
  });
});

test("Google model maps only a verified Google identity and strips native SDK fields", () => {
  const user = {
    ...identity,
    photoURL: identity.photoUrl,
    providerData: [{ providerId: "google.com" }],
    getIdToken: () => "secret",
  };
  const model = toGoogleIdentityModel(user);
  assert.deepEqual(model, identity);
  assert.deepEqual(toGoogleIdentityEntity(model), identity);
  assert.notEqual(model, user);
  assert.equal(
    toGoogleIdentityModel({ ...user, providerData: [{ providerId: "password" }] }),
    null
  );
  assert.equal(toGoogleIdentityModel(null), null);
  assert.equal(
    toGoogleIdentityModel({
      ...user,
      providerData: [{ providerId: "google.com", photoURL: "https://example.test/provider.jpg" }],
    }).photoUrl,
    "https://example.test/provider.jpg"
  );
  for (const photoURL of [
    null,
    "",
    "file:///local/photo.jpg",
    "http://example.test/photo",
    "not-a-url",
    "https://",
    "https://user:password@example.test/photo",
  ]) {
    assert.equal(toGoogleIdentityModel({ ...user, photoURL }).photoUrl, null);
  }
  assert.deepEqual(toSessionHintModel(linked), { profileId: linked.id, onboarded: true });
});

test("guest login asks for a name, trims input and preserves the existing profile UUID", async () => {
  const savedGuest = { ...guest, displayName: "Nama Lama" };
  const f = fixture({ profile: null, guestProfile: savedGuest });
  await f.useCases.continueAsGuest(
    null,
    async (initialName) => {
      assert.equal(initialName, "Nama Lama");
      assert.equal(f.current().active, null);
      assert.deepEqual(f.publications, []);
      return "   Nurdin Alawiyah   ";
    },
    f.output
  );
  assert.deepEqual(f.publications.at(-1).session.profile, {
    ...savedGuest,
    displayName: "Nurdin Alawiyah",
  });
});

test("cancelling the guest name prompt does not switch or write the active session", async () => {
  const f = fixture({ profile: linked });
  await f.useCases.continueAsGuest(identity, async () => null, f.output);
  assert.deepEqual(f.current().active, linked);
  assert.deepEqual(f.calls, ["guest-lookup"]);
  assert.deepEqual(f.publications, []);
});

test("guest names cannot be blank or exceed the domain length limit", async () => {
  for (const name of ["", "  \t ", "x".repeat(61)]) {
    const f = fixture({ profile: null });
    await assert.rejects(
      f.useCases.continueAsGuest(null, async () => name, f.output),
      {
        kind: "validation",
        code: "guest-name-invalid",
      }
    );
    assert.equal(f.current().active, null);
    assert.deepEqual(f.publications, []);
    assert.deepEqual(f.calls, ["guest-lookup"]);
  }
});

test("guest entry suspends old access before restoring a local profile", async () => {
  const f = fixture({ profile: linked });
  await f.useCases.continueAsGuest(identity, async () => "Nurdin", f.output);
  assert.deepEqual(
    f.publications.map(({ session }) => session.status),
    ["loading", "guest"]
  );
  assert.deepEqual(f.calls, ["guest-lookup", "sign-out", "guest", "hint"]);
  assert.equal(f.publications.at(-1).session.profile.displayName, "Nurdin");
});

test("switching from Google to Guest does not retain Google account photo", async () => {
  const f = fixture({ profile: linked });
  await f.useCases.restore(identity, f.output);
  assert.equal(f.publications.at(-1).session.identity.photoUrl, identity.photoUrl);
  await f.useCases.continueAsGuest(identity, async () => "Nurdin", f.output);
  assert.deepEqual(f.publications.at(-1).session, {
    ...asGuest,
    profile: { ...guest, displayName: "Nurdin" },
  });
});

test("onboarding refresh cannot publish an identity for a different profile UID", async () => {
  const f = fixture({ profile: linked });
  await assert.rejects(
    f.useCases.completeOnboarding(
      {
        ...asGoogle,
        identity: { ...identity, uid: "firebase-other" },
      },
      f.output
    ),
    { kind: "authentication", code: "google-identity-mismatch" }
  );
  assert.deepEqual(f.publications, []);
});

test("shared exceptions preserve typed errors and hide technical details from failures", async () => {
  const cause = new Error("private technical details");
  const exception = new DatabaseException(
    "profile-database-failed",
    "Unable to access profile.",
    cause
  );
  assert.ok(exception instanceof AppException);
  assert.equal(exception.cause, cause);
  assert.equal(normalizeException(exception), exception);
  assert.deepEqual(toFailure(exception), { kind: "database", code: "profile-database-failed" });
  assert.deepEqual(toFailure(cause), { kind: "unexpected", code: "unexpected-error" });
  assert.ok(normalizeException(cause) instanceof UnexpectedException);
  await assert.rejects(
    withException(
      async () => {
        throw cause;
      },
      (error) => new DatabaseException("read-failed", undefined, error)
    ),
    (error) => error instanceof DatabaseException && error.cause === cause
  );
  await assert.rejects(
    withException(
      async () => {
        throw exception;
      },
      (error) => new ServerException("wrong-type", undefined, error)
    ),
    (error) => error === exception
  );
  assert.equal(
    await withException(
      async () => 42,
      () => new UnexpectedException()
    ),
    42
  );
});

test("SDK errors are normalized and translated by code without exposing native messages", () => {
  const network = { code: "auth/network-request-failed", message: "sensitive SDK message" };
  const failure = toFailure(mapGoogleAuthException(network));
  assert.deepEqual(failure, { kind: "network", code: "network-unavailable" });
  assert.equal(getAuthErrorMessageKey(failure, "google"), "login.network_error");
  assert.equal(
    getAuthErrorMessageKey(
      toFailure(mapGoogleAuthException({ code: "auth/operation-not-allowed" })),
      "google"
    ),
    "login.google_unavailable"
  );
  assert.equal(
    getAuthErrorMessageKey(
      toFailure(mapGoogleAuthException({ code: "auth/too-many-requests" })),
      "google"
    ),
    "login.rate_limited"
  );
  const conflict = new ConflictException("profile-link-pending");
  assert.equal(mapGoogleAuthException(conflict), conflict);
  assert.equal(getAuthErrorMessageKey(toFailure(conflict), "session"), "login.account_conflict");
  assert.equal(
    getAuthErrorMessageKey(toFailure(new Error("private")), "session"),
    "login.session_error"
  );
});

test("HTTP status logging remains available for generic server failures", () => {
  const error = new ServerException("service-failed", undefined, { status: 503 });
  assert.equal(getExceptionLogDetails(error).httpStatus, 503);
});

test("guest login failure blocks previous access and publishes a safe failure", async () => {
  const f = fixture({ profile: linked });
  const error = new DatabaseException("profile-database-failed", "private message");
  f.profiles.resumeGuest = async () => {
    throw error;
  };
  await assert.rejects(
    f.useCases.continueAsGuest(identity, async () => "Nurdin", f.output),
    (caught) => caught === error
  );
  assert.deepEqual(f.publications.at(-1).session, {
    status: "error",
    profile: null,
    failure: { kind: "database", code: "profile-database-failed" },
  });
});

test("incomplete onboarding is a validation exception", async () => {
  const f = fixture({ profile: { ...guest, onboarded: false } });
  await assert.rejects(
    f.useCases.completeOnboarding(asGuest, f.output),
    (error) => error instanceof ValidationException && error.code === "setup-incomplete"
  );
});

test("Google picker cancellation is not a failure and leaves guest access unchanged", async () => {
  const f = fixture({ user: null });
  const result = await f.useCases.loginWithGoogle(
    asGuest,
    async () => {
      assert.fail("A cancelled sign-in must not request confirmation");
    },
    f.output
  );
  assert.equal(result, "cancelled");
  assert.equal(f.current().active, guest);
  assert.deepEqual(f.publications, []);
});

test("error logs retain safe native codes but exclude raw SDK data and messages", () => {
  const sdkError = {
    code: "auth/network-request-failed",
    nativeErrorCode: 17020,
    message: "sensitive-message",
    userInfo: { token: "secret-token" },
  };
  assert.deepEqual(getExceptionLogDetails(mapGoogleAuthException(sdkError)), {
    exception: "NetworkException",
    kind: "network",
    code: "network-unavailable",
    sdkCode: "auth/network-request-failed",
    nativeCode: "17020",
  });
  assert.deepEqual(getExceptionLogDetails(mapGoogleAuthException({ code: "10" })), {
    exception: "ConfigurationException",
    kind: "configuration",
    code: "google-sdk-unavailable",
    sdkCode: "10",
  });
  assert.deepEqual(
    getExceptionLogDetails(mapGoogleAuthException({ code: "Bearer secret-token" })),
    {
      exception: "AuthenticationException",
      kind: "authentication",
      code: "google-auth-failed",
    }
  );
  assert.deepEqual(getExceptionLogDetails(new Error("private financial info")), {
    exception: "UnexpectedException",
    kind: "unexpected",
    code: "unexpected-error",
  });
});
