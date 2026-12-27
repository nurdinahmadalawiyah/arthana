import assert from "node:assert/strict";
import { test } from "node:test";
import {
  getGoogleConnection,
  verifiedGoogleIdentity,
} from "@/features/auth/domain/entities/google-connection-entity";
import type { GoogleIdentityEntity } from "@/features/auth/domain/entities/google-identity-entity";
import type { LocalProfileEntity } from "@/features/auth/domain/entities/local-profile-entity";

const profile: LocalProfileEntity = {
  id: "local-1",
  displayName: "Nara",
  methodId: null,
  firebaseUid: "uid-1",
  useGoogleGreetingName: false,
  onboarded: false,
};

const identity: GoogleIdentityEntity = {
  uid: "uid-1",
  displayName: "Nara Google",
  email: "nara@example.test",
  photoUrl: null,
};

test("verifiedGoogleIdentity returns identity only when profile UID matches available observation", () => {
  assert.deepEqual(verifiedGoogleIdentity(profile, { status: "available", identity }), identity);
  assert.equal(
    verifiedGoogleIdentity(profile, {
      status: "available",
      identity: { ...identity, uid: "other-uid" },
    }),
    null
  );
  assert.equal(verifiedGoogleIdentity(profile, { status: "checking" }), null);
  assert.equal(
    verifiedGoogleIdentity({ ...profile, firebaseUid: null }, { status: "available", identity }),
    null
  );
});

test("getGoogleConnection derives connection status from profile and observation", () => {
  assert.equal(
    getGoogleConnection({ ...profile, firebaseUid: null }, { status: "available", identity }),
    "unlinked"
  );
  assert.equal(getGoogleConnection(profile, { status: "checking" }), "checking");
  assert.equal(getGoogleConnection(profile, { status: "unavailable" }), "unavailable");
  assert.equal(
    getGoogleConnection(profile, {
      status: "available",
      identity: { ...identity, uid: "other-uid" },
    }),
    "reconnect-required"
  );
  assert.equal(getGoogleConnection(profile, { status: "available", identity }), "connected");
});
