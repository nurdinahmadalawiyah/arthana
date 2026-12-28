import assert from "node:assert/strict";
import { mock } from "node:test";
import type {
  GoogleIdentityEntity,
  GoogleIdentityObservation,
} from "@/features/auth/domain/entities/google-identity-entity";
import type { LocalProfileEntity } from "@/features/auth/domain/entities/local-profile-entity";
import type { GoogleAuthRepository } from "@/features/auth/domain/repositories/google-auth-repository";
import type { LocalProfileRepository } from "@/features/auth/domain/repositories/local-profile-repository";

export const localProfile: LocalProfileEntity = {
  id: "local-profile",
  displayName: "Nara",
  methodId: null,
  firebaseUid: null,
  useGoogleGreetingName: false,
  onboarded: false,
};

export const googleIdentity: GoogleIdentityEntity = {
  uid: "google-user",
  displayName: "Google display name",
  email: "nara@example.test",
  photoUrl: null,
};

export function createUseCaseFixture() {
  let profile: LocalProfileEntity | null = null;
  let identity: GoogleIdentityEntity | null = null;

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
    subscribe: mock.fn((_listener: (observation: GoogleIdentityObservation) => void) => () => {}),
    getCurrentIdentity: mock.fn(async () => identity),
    signIn: mock.fn(async () => {
      identity = googleIdentity;
      return googleIdentity;
    }),
    signOut: mock.fn(async () => {
      identity = null;
    }),
  } satisfies GoogleAuthRepository;

  const clearPreferences = mock.fn(async () => {});

  return {
    profiles,
    google,
    clearPreferences,
    setProfile: (next: LocalProfileEntity | null) => {
      profile = next;
    },
    setIdentity: (next: GoogleIdentityEntity | null) => {
      identity = next;
    },
  };
}
