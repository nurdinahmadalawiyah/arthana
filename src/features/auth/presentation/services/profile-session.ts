import { useShallow } from "zustand/react/shallow";
import {
  completeOnboardingSession,
  setActiveMethod,
  updateGreetingName,
} from "../controllers/session-controller";
import { useSessionStore } from "../store/session-store";
import type { LocalProfileEntity } from "../../domain/entities/local-profile-entity";

export type SessionProfile = Readonly<Pick<LocalProfileEntity, "id" | "onboarded" | "methodId">>;

function selectProfile({
  local,
}: ReturnType<typeof useSessionStore.getState>): SessionProfile | null {
  const profile = local.profile;
  if (!profile) return null;
  const { id, onboarded, methodId } = profile;
  return { id, onboarded, methodId };
}

export function useSessionProfile(): SessionProfile | null {
  return useSessionStore(useShallow(selectProfile));
}

export const profileSession = {
  getProfile: () => selectProfile(useSessionStore.getState()),
  isBlocked: () => useSessionStore.getState().local.status === "error",
  subscribeToIdentityChanges: (listener: () => void) =>
    useSessionStore.subscribe((state, previous) => {
      if (state.local.profile?.id !== previous.local.profile?.id) listener();
    }),
  saveMethod: setActiveMethod,
  saveGreetingName: updateGreetingName,
  completeOnboarding: completeOnboardingSession,
};
