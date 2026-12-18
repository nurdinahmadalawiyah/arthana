import type { LocalProfileRepository } from "../repositories/local-profile-repository";
import type { GoogleAuthRepository } from "../repositories/google-auth-repository";
import { createContinueAsGuestUseCase } from "./continue-as-guest-usecase";
import { createSignInWithGoogleUseCase } from "./sign-in-with-google-usecase";
import { createDisconnectGoogleUseCase } from "./disconnect-google-usecase";
import { createCompleteOnboardingUseCase } from "./complete-onboarding-usecase";

export interface AuthUseCaseDependencies {
  profiles: LocalProfileRepository;
  google: GoogleAuthRepository;
}

export function createAuthUseCases({ profiles, google }: AuthUseCaseDependencies) {
  return {
    restore: profiles.getLocalProfile,
    continueAsGuest: createContinueAsGuestUseCase(profiles),
    authenticateGoogle: google.signIn,
    connectGoogle: createSignInWithGoogleUseCase(profiles, google),
    disconnectGoogle: createDisconnectGoogleUseCase(profiles),
    signOutGoogle: google.signOut,
    completeOnboarding: createCompleteOnboardingUseCase(profiles),
    observeGoogleIdentity: google.subscribe,
    getCurrentGoogleIdentity: google.getCurrentIdentity,
    setActiveMethod: profiles.setActiveMethod,
  };
}
