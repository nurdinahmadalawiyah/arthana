import {
  AuthenticationException,
  ConflictException,
  normalizeException,
  toFailure,
} from "@/core/errors";
import { authUseCases } from "@/core/di/auth";
import { logException } from "@/core/logger/logger";
import { restoreProfilePersona } from "@/core/theme/profile-persona";
import type { BudgetingPersonaId } from "@/shared/types/budgeting-persona";
import type { GoogleIdentityEntity } from "../../domain/entities/google-identity-entity";
import type { LocalProfileEntity } from "../../domain/entities/local-profile-entity";
import { verifiedGoogleIdentity } from "../../domain/entities/google-connection-entity";
import { requiresGoogleLinkConfirmation } from "../../domain/usecases/sign-in-with-google-usecase";
import {
  clearProfileCaches,
  hydrateProfile,
  resetAppPreferences,
} from "../services/session-profile-lifecycle";
import {
  selectCanDisconnectGoogle,
  selectIsGoogleConnected,
  selectGoogleIdentity,
  useSessionStore,
  type AuthOperation,
} from "../store/session-store";

type ConfirmAccount = (identity: GoogleIdentityEntity) => Promise<boolean>;

const getState = useSessionStore.getState;
const setState = useSessionStore.setState;
let initialization: Promise<void> | undefined;
let stopObservingGoogle: (() => void) | undefined;

function blockLocalAccess(error: unknown) {
  setState({ local: { status: "error", profile: null, failure: toFailure(error) } });
  clearProfileCaches();
}

async function publishProfile(profile: LocalProfileEntity, refresh = false) {
  const previous = getState().local.profile;
  const changedProfile = previous?.id !== profile.id;
  try {
    if (changedProfile) setState({ local: { status: "loading", profile: null } });
    if (changedProfile || refresh) {
      await hydrateProfile(profile, changedProfile);
    } else if (previous.methodId !== profile.methodId) {
      restoreProfilePersona(profile.methodId);
    }
    setState({ local: { status: "ready", profile } });
  } catch (error) {
    blockLocalAccess(error);
    throw error;
  }
}

async function runExclusive<T>(operation: AuthOperation, execute: () => Promise<T>): Promise<T> {
  if (getState().operation) {
    const error = new ConflictException("session-operation-in-progress");
    logException(`[Auth] ${operation}`, error, "warn");
    throw error;
  }
  setState({ operation });
  try {
    return await execute();
  } catch (error) {
    const exception = normalizeException(error);
    logException(`[Auth] ${operation}`, exception);
    throw exception;
  } finally {
    setState({ operation: null });
  }
}

function startGoogleObservation() {
  // Ignore callbacks queued by a subscription that has already been replaced.
  try {
    stopObservingGoogle?.();
  } catch (error) {
    logException("[Auth] stop-google-observation", error, "warn");
  }
  let active = true;
  let unsubscribe: (() => void) | undefined;
  stopObservingGoogle = () => {
    active = false;
    unsubscribe?.();
  };
  setState({ observation: { status: "checking" } });
  try {
    unsubscribe = authUseCases.observeGoogleIdentity((observation) => {
      if (active) setState({ observation });
    });
  } catch (error) {
    logException("[Auth] observe-google-identity", error, "warn");
    setState({ observation: { status: "unavailable" } });
  }
}

async function refreshGoogleObservation() {
  const previous = getState().observation;
  try {
    const identity = await authUseCases.getCurrentGoogleIdentity();
    // An observer notification that arrived during the read is already newer.
    if (getState().observation === previous) {
      setState({ observation: { status: "available", identity } });
    }
  } catch (error) {
    if (getState().observation === previous) {
      setState({ observation: { status: "unavailable" } });
      throw error;
    }
    logException("[Auth] read-google-identity", error, "warn");
  }
}

async function clearNativeGoogle() {
  try {
    await authUseCases.signOutGoogle();
    setState({ cleanupPending: false, observation: { status: "available", identity: null } });
  } catch (error) {
    setState({ cleanupPending: true });
    throw error;
  }
}

export function initializeSession() {
  initialization ??= runExclusive("restore-session", async () => {
    const hadProfile = !!getState().local.profile;
    setState({ local: { status: "loading", profile: null } });
    try {
      const profile = await authUseCases.restore();
      if (profile) await publishProfile(profile);
      else {
        if (hadProfile) clearProfileCaches();
        setState({ local: { status: "ready", profile: null } });
      }
    } catch (error) {
      logException("[Auth] restore-session", error);
      if (getState().local.status !== "error") blockLocalAccess(error);
      return;
    }
    // Local profile access never waits for the native Firebase callback.
    startGoogleObservation();
  }).finally(() => {
    initialization = undefined;
  });
  return initialization;
}

export function continueAsGuest(name: string, beforeActivate?: () => Promise<void>) {
  return runExclusive("continue-as-guest", async () => {
    const profile = await authUseCases.continueAsGuest(name);
    // Publishing a new profile can replace the navigator that owns the native name sheet.
    await beforeActivate?.();
    await publishProfile(profile);
  });
}

export function loginWithGoogle(confirm: ConfirmAccount, signal: AbortSignal) {
  const alreadyConnected = selectIsGoogleConnected(getState());
  return runExclusive("sign-in-with-google", async () => {
    if (alreadyConnected) throw new ConflictException("profile-already-linked");
    if (signal.aborted) return false;
    const identity = await authUseCases.authenticateGoogle();
    if (!identity) return false;
    let committed = false;
    let cleanupAttempted = false;
    const cancel = async () => {
      cleanupAttempted = true;
      try {
        await clearNativeGoogle();
      } catch (cause) {
        throw new AuthenticationException("google-session-cleanup-failed", undefined, cause);
      }
      return false;
    };
    try {
      const profile = getState().local.profile;
      if (signal.aborted) return await cancel();
      if (requiresGoogleLinkConfirmation(profile, identity) && !(await confirm(identity))) {
        return await cancel();
      }
      if (signal.aborted) return await cancel();
      // Navigation may cancel sign-in before the commit. A started SQLite write is atomic.
      setState({ operation: "connect-google" });
      const linked = await authUseCases.connectGoogle(identity, signal);
      if (!linked) return await cancel();
      committed = true;
      setState({ cleanupPending: false });
      await publishProfile(linked);
      if (getState().observation.status !== "available") startGoogleObservation();
      await refreshGoogleObservation();
      if (!verifiedGoogleIdentity(linked, getState().observation)) {
        throw new AuthenticationException("google-identity-mismatch");
      }
      return true;
    } catch (error) {
      if (!committed && !cleanupAttempted) {
        // Do not unlink the local profile or hide the original error.
        await clearNativeGoogle().catch((cause) =>
          logException("[Auth] cleanup-google-session", cause, "warn")
        );
      }
      throw error;
    }
  });
}

export function disconnectGoogle() {
  return runExclusive("disconnect-google", async () => {
    const profile = getState().local.profile;
    if (profile?.firebaseUid) {
      // A failed optional SQLite write leaves the current profile and cache intact.
      await publishProfile(await authUseCases.disconnectGoogle(profile));
    }
    try {
      await clearNativeGoogle();
    } catch (cause) {
      throw new AuthenticationException("google-local-disconnected", undefined, cause);
    }
  });
}

export function resetLocalData(confirmation: string) {
  return runExclusive("reset-local-data", async () => {
    const profile = getState().local.profile;
    if (!profile) throw new AuthenticationException("local-profile-required");

    await authUseCases.resetLocalData(profile.id, confirmation);

    const shouldSignOutGoogle =
      selectCanDisconnectGoogle(getState()) || getState().observation.status === "checking";
    setState({ local: { status: "loading", profile: null } });
    try {
      clearProfileCaches();
      let googleSessionCleared = true;
      if (shouldSignOutGoogle) {
        try {
          await clearNativeGoogle();
        } catch (error) {
          googleSessionCleared = false;
          logException("[Auth] reset-local-data-google-sign-out", error, "warn");
        }
      }
      await resetAppPreferences();
      return { googleSessionCleared };
    } finally {
      // SQLite has committed. The root navigator now opens onboarding for the empty session.
      setState({ local: { status: "ready", profile: null } });
    }
  });
}

export function completeOnboardingSession(profileId: string) {
  return runExclusive("complete-onboarding", async () => {
    const profile = getState().local.profile;
    if (!profile) throw new AuthenticationException("local-profile-required");
    if (profile.id !== profileId) throw new ConflictException("active-profile-changed");
    try {
      // Initial setup has already committed. A failed reload requires local recovery.
      await publishProfile(await authUseCases.completeOnboarding(profileId), true);
    } catch (error) {
      if (getState().local.status !== "error") blockLocalAccess(error);
      throw error;
    }
  });
}

export function updateGreetingName(profileId: string, nickname: string, useGoogleName: boolean) {
  return runExclusive("update-greeting-name", async () => {
    const state = getState();
    if (state.local.profile?.id !== profileId) {
      throw new ConflictException("active-profile-changed");
    }

    const identity = useGoogleName ? selectGoogleIdentity(state) : null;
    if (useGoogleName && !identity?.displayName?.trim()) {
      throw new AuthenticationException("google-identity-mismatch");
    }

    await publishProfile(
      await authUseCases.updateGreetingName(profileId, nickname, identity?.uid ?? null)
    );
  });
}

export function setActiveMethod(profileId: string, methodId: BudgetingPersonaId) {
  return runExclusive("set-active-method", async () => {
    const profile = getState().local.profile;
    if (!profile || profile.id !== profileId)
      throw new AuthenticationException("local-profile-required");
    await authUseCases.setActiveMethod(methodId);
    await publishProfile({ ...profile, methodId }, true);
  });
}
