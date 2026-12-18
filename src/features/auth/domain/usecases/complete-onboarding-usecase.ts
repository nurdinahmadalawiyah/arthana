import { ValidationException } from "@/core/errors";
import type { SessionEntity } from "../entities/session-entity";
import type { LocalProfileRepository } from "../repositories/local-profile-repository";
import { publishProfile, type SessionOutput } from "./session-output";

export function createCompleteOnboardingUseCase(profiles: LocalProfileRepository) {
  return async (current: SessionEntity, output: SessionOutput) => {
    const profile = await profiles.getActiveProfile();
    if (!profile?.onboarded || profile.id !== current.profile?.id)
      throw new ValidationException("setup-incomplete", "Setup incomplete.");
    await publishProfile(
      output,
      profile,
      current.status === "google" ? current.identity : null,
      true
    );
  };
}
