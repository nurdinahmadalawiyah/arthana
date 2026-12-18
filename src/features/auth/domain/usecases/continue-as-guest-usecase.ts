import { ValidationException } from "@/core/errors";
import type { LocalProfileRepository } from "../repositories/local-profile-repository";

export const MAX_GUEST_NAME_LENGTH = 60;

export function isValidGuestName(name: string): boolean {
  const normalized = name.trim();
  return normalized.length > 0 && normalized.length <= MAX_GUEST_NAME_LENGTH;
}

export function createContinueAsGuestUseCase(profiles: LocalProfileRepository) {
  return async (name: string) => {
    if (!isValidGuestName(name)) throw new ValidationException("guest-name-invalid");
    return profiles.saveGuestProfile(name.trim());
  };
}
