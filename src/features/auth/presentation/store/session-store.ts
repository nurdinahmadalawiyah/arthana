import type { AppFailure } from "@/core/errors";
import { create } from "zustand";
import type { GoogleIdentityObservation } from "../../domain/entities/google-identity-entity";
import type { LocalProfileEntity } from "../../domain/entities/local-profile-entity";
import {
  getGoogleConnection,
  verifiedGoogleIdentity,
} from "../../domain/entities/google-connection-entity";

export type LocalSessionState =
  | { status: "loading"; profile: null }
  | { status: "error"; profile: null; failure: AppFailure }
  | { status: "ready"; profile: LocalProfileEntity | null };

export type AuthOperation =
  | "restore-session"
  | "continue-as-guest"
  | "sign-in-with-google"
  | "connect-google"
  | "disconnect-google"
  | "reset-local-data"
  | "complete-onboarding"
  | "set-active-method"
  | "update-greeting-name";

interface State {
  local: LocalSessionState;
  observation: GoogleIdentityObservation;
  operation: AuthOperation | null;
  cleanupPending: boolean;
}

export const useSessionStore = create<State>(() => ({
  local: { status: "loading", profile: null },
  observation: { status: "checking" },
  operation: null,
  cleanupPending: false,
}));

export const selectProfile = (state: State) => state.local.profile;
export const selectBusy = (state: State) => state.operation !== null;
export const selectHasGoogleLink = (state: State) => !!state.local.profile?.firebaseUid;
export const selectGoogleSignIn = (state: State) =>
  state.operation === "sign-in-with-google" || state.operation === "connect-google";

export function selectGoogleIdentity(state: State) {
  if (state.cleanupPending || selectGoogleSignIn(state)) return null;
  return verifiedGoogleIdentity(state.local.profile, state.observation);
}

export const selectIsGoogleConnected = (state: State) => !!selectGoogleIdentity(state);
export const selectGoogleEmail = (state: State) => selectGoogleIdentity(state)?.email ?? null;
export const selectGoogleDisplayName = (state: State) =>
  selectGoogleIdentity(state)?.displayName ?? null;
export const selectGooglePhoto = (state: State) => selectGoogleIdentity(state)?.photoUrl ?? null;

export function selectEffectiveDisplayName(state: State): string | null {
  const profile = state.local.profile;
  if (!profile) return null;
  return (
    (profile.useGoogleGreetingName ? selectGoogleDisplayName(state)?.trim() : null) ||
    profile.displayName?.trim() ||
    null
  );
}

export function selectGoogleConnection(state: State) {
  const connection = getGoogleConnection(state.local.profile, state.observation);
  return connection === "connected" && !selectIsGoogleConnected(state)
    ? "reconnect-required"
    : connection;
}

export function selectCanDisconnectGoogle(state: State) {
  if (selectHasGoogleLink(state) || state.cleanupPending) return true;
  // Recover stale native credentials after restart without persisting another flag.
  return (
    !!state.local.profile &&
    !selectGoogleSignIn(state) &&
    state.observation.status === "available" &&
    !!state.observation.identity
  );
}
