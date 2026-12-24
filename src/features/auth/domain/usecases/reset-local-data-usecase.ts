import { ValidationException } from "@/core/errors";
import type { LocalProfileRepository } from "../repositories/local-profile-repository";

export const RESET_CONFIRMATION_WORD = "RESET";

export function createResetLocalDataUseCase(
  profiles: LocalProfileRepository,
  clearPreferences: () => Promise<void>
) {
  return async (profileId: string, confirmation: string): Promise<void> => {
    if (confirmation !== RESET_CONFIRMATION_WORD) {
      throw new ValidationException("invalid-reset-confirmation");
    }

    // A preference storage failure must leave the profile available to retry the reset.
    await clearPreferences();
    await profiles.deleteLocalProfile(profileId);
  };
}
