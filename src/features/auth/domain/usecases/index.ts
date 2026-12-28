import type { LocalProfileRepository } from "../repositories/local-profile-repository";
import type { GoogleAuthRepository } from "../repositories/google-auth-repository";
import { createContinueAsGuestUseCase } from "./continue-as-guest-usecase";
import { createSignInWithGoogleUseCase } from "./sign-in-with-google-usecase";
import { createDisconnectGoogleUseCase } from "./disconnect-google-usecase";
import { createCompleteOnboardingUseCase } from "./complete-onboarding-usecase";
import { createResetLocalDataUseCase } from "./reset-local-data-usecase";
import { createUpdateGreetingNameUseCase } from "./update-greeting-name-usecase";

export interface AuthUseCaseDependencies {
  profiles: LocalProfileRepository;
  google: GoogleAuthRepository;
  clearPreferences: () => Promise<void>;
}

export function createAuthUseCases({
  profiles,
  google,
  clearPreferences,
}: AuthUseCaseDependencies) {
  return {
    restore: profiles.getLocalProfile,
    continueAsGuest: createContinueAsGuestUseCase(profiles),
    updateGreetingName: createUpdateGreetingNameUseCase(profiles),
    authenticateGoogle: google.signIn,
    connectGoogle: createSignInWithGoogleUseCase(profiles, google),
    disconnectGoogle: createDisconnectGoogleUseCase(profiles),
    resetLocalData: createResetLocalDataUseCase(profiles, clearPreferences),
    signOutGoogle: google.signOut,
    completeOnboarding: createCompleteOnboardingUseCase(profiles),
    observeGoogleIdentity: google.subscribe,
    getCurrentGoogleIdentity: google.getCurrentIdentity,
    setActiveMethod: profiles.setActiveMethod,
  };
}
