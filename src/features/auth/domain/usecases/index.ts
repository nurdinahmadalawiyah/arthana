import type { LocalProfileRepository } from "../repositories/local-profile-repository";
import type { GoogleAuthRepository } from "../repositories/google-auth-repository";
import { createContinueAsGuestUseCase } from "./continue-as-guest-usecase";
import { createRestoreSessionUseCase } from "./restore-session-usecase";
import { createSignInWithGoogleUseCase } from "./sign-in-with-google-usecase";
import { createSignOutUseCase } from "./sign-out-usecase";
import { createCompleteOnboardingUseCase } from "./complete-onboarding-usecase";

export interface AuthUseCaseDependencies {
  profiles: LocalProfileRepository;
  google: GoogleAuthRepository;
}

export function createAuthUseCases({ profiles, google }: AuthUseCaseDependencies) {
  return {
    restore: createRestoreSessionUseCase(profiles, google),
    continueAsGuest: createContinueAsGuestUseCase(profiles, google),
    loginWithGoogle: createSignInWithGoogleUseCase(profiles, google),
    logout: createSignOutUseCase(profiles, google),
    completeOnboarding: createCompleteOnboardingUseCase(profiles),
    observeGoogleIdentity: google.subscribe,
    setActiveMethod: profiles.setActiveMethod,
  };
}
