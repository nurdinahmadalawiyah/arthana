import type { LocalProfileRepository } from "../repositories/local-profile-repository";
import type { GoogleAuthRepository } from "../repositories/google-auth-repository";
import type { SessionHintRepository } from "../repositories/session-hint-repository";
import { createContinueAsGuestUseCase } from "./continue-as-guest-usecase";
import { createRestoreSessionUseCase } from "./restore-session-usecase";
import { createSignInWithGoogleUseCase } from "./sign-in-with-google-usecase";
import { createSignOutUseCase } from "./sign-out-usecase";
import { createCompleteOnboardingUseCase } from "./complete-onboarding-usecase";
import { createObserveGoogleIdentityUseCase } from "./observe-google-identity-usecase";
import { createSetActiveMethodUseCase } from "./set-active-method-usecase";

export interface AuthUseCaseDependencies {
  profiles: LocalProfileRepository;
  google: GoogleAuthRepository;
  hints: SessionHintRepository;
}

export function createAuthUseCases({ profiles, google, hints }: AuthUseCaseDependencies) {
  return {
    restore: createRestoreSessionUseCase(profiles, google, hints),
    continueAsGuest: createContinueAsGuestUseCase(profiles, google, hints),
    loginWithGoogle: createSignInWithGoogleUseCase(profiles, google, hints),
    logout: createSignOutUseCase(profiles, google, hints),
    completeOnboarding: createCompleteOnboardingUseCase(profiles, hints),
    observeGoogleIdentity: createObserveGoogleIdentityUseCase(google),
    setActiveMethod: createSetActiveMethodUseCase(profiles),
  };
}
