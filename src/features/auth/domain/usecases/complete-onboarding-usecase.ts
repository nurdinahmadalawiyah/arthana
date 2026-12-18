import { ValidationException } from "@/core/errors";
import type { LocalProfileRepository } from "../repositories/local-profile-repository";

export function createCompleteOnboardingUseCase(profiles: LocalProfileRepository) {
  return async (profileId: string) => {
    const profile = await profiles.getLocalProfile();
    if (!profile?.onboarded || profile.id !== profileId)
      throw new ValidationException("setup-incomplete", "Setup incomplete.");
    return profile;
  };
}
