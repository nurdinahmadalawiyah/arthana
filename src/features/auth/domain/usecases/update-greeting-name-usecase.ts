import { ValidationException } from "@/core/errors";
import type { LocalProfileRepository } from "../repositories/local-profile-repository";
import { isValidGuestName } from "./continue-as-guest-usecase";

export function createUpdateGreetingNameUseCase(profiles: LocalProfileRepository) {
  return async (profileId: string, nickname: string, googleUid: string | null) => {
    if (googleUid === null && !isValidGuestName(nickname)) {
      throw new ValidationException("guest-name-invalid");
    }
    return profiles.updateGreetingName(profileId, nickname.trim(), googleUid);
  };
}
