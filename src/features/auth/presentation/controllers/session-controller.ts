import { ConflictException, normalizeException, toFailure } from "@/core/errors";
import { authUseCases } from "@/core/di/auth";
import { logException } from "@/core/logger/logger";
import type { GoogleIdentityEntity } from "../../domain/entities/google-identity-entity";
import type { SessionEntity } from "../../domain/entities/session-entity";
import type { RequestGuestName } from "../../domain/usecases/continue-as-guest-usecase";
import type { ConfirmAccount } from "../../domain/usecases/sign-in-with-google-usecase";
import type { SessionOutput } from "../../domain/usecases/session-output";
import { clearProfileCaches, hydrateProfile } from "../services/session-profile-lifecycle";
import { useSessionStore, type SessionViewState } from "../store/session-store";

let nativeIdentity: GoogleIdentityEntity | null = null;
let initialIdentity: Promise<GoogleIdentityEntity | null> | undefined;
let initialization: Promise<void> | undefined;
let working = false;

function clearAccess(session: SessionViewState) {
  useSessionStore.setState({ session });
  clearProfileCaches();
}

const output: SessionOutput = {
  async publish(session, refresh = false) {
    if (!session.profile) {
      clearAccess(session);
      return;
    }
    const previousId = useSessionStore.getState().session.profile?.id;
    await hydrateProfile(session.profile, previousId, refresh);
    useSessionStore.setState({ session });
  },
  async suspendAccess() {
    clearAccess({ status: "loading", profile: null });
  },
  async failAccess(failure) {
    clearAccess({ status: "error", profile: null, failure });
  },
};

function currentSession(): SessionEntity {
  const { session } = useSessionStore.getState();
  if (session.status === "guest" || session.status === "google" || session.status === "signed-out")
    return session;
  return { status: "signed-out", profile: null };
}

async function runExclusive<T>(name: string, operation: () => Promise<T>): Promise<T> {
  if (working) {
    const exception = new ConflictException("session-operation-in-progress");
    logException(`[Auth] ${name}`, exception, "warn");
    throw exception;
  }
  working = true;
  useSessionStore.setState({ busy: true });
  try {
    return await operation();
  } catch (error) {
    const exception = normalizeException(error);
    logException(`[Auth] ${name}`, exception);
    throw exception;
  } finally {
    working = false;
    useSessionStore.setState({ busy: false });
  }
}

function waitForNativeIdentity() {
  initialIdentity ??= new Promise((resolve) => {
    let first = true;
    authUseCases.observeGoogleIdentity((user) => {
      nativeIdentity = user;
      if (first) {
        first = false;
        resolve(user);
        return;
      }
      const { session } = useSessionStore.getState();
      if (!working && session.status === "google" && user?.uid !== session.profile.firebaseUid) {
        void disconnectGoogle().catch((error) => output.failAccess(toFailure(error)));
      }
    });
  });
  return initialIdentity;
}

export function initializeSession() {
  initialization ??= runExclusive("restore-session", async () => {
    await output.suspendAccess();
    try {
      await waitForNativeIdentity();
      await authUseCases.restore(nativeIdentity, output);
    } catch (error) {
      logException("[Auth] restore-session", error);
      await output.failAccess(toFailure(error));
    }
  }).finally(() => {
    initialization = undefined;
  });
  return initialization;
}

export function continueAsGuest(requestName: RequestGuestName) {
  return runExclusive("continue-as-guest", () =>
    authUseCases.continueAsGuest(nativeIdentity, requestName, output)
  );
}

export function loginWithGoogle(confirm: ConfirmAccount) {
  return runExclusive("sign-in-with-google", () =>
    authUseCases.loginWithGoogle(currentSession(), confirm, output)
  );
}

export function disconnectGoogle() {
  return runExclusive("disconnect-google", () =>
    authUseCases.disconnectGoogle(currentSession(), output)
  );
}

export function pauseOnboarding() {
  return runExclusive("pause-onboarding", async () => {
    const { profile } = currentSession();
    if (profile && !profile.onboarded) {
      await output.publish({ status: "signed-out", profile: null });
    }
  });
}

export function completeOnboardingSession() {
  return runExclusive("complete-onboarding", () =>
    authUseCases.completeOnboarding(currentSession(), output)
  );
}
