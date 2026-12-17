import { ValidationException, toFailure } from "@/core/errors";
import type { GoogleIdentityEntity } from "../entities/google-identity-entity";
import type { LocalProfileRepository } from "../repositories/local-profile-repository";
import type { GoogleAuthRepository } from "../repositories/google-auth-repository";
import type { SessionHintRepository } from "../repositories/session-hint-repository";
import { publishProfile, type SessionOutput } from "./session-output";

export const MAX_GUEST_NAME_LENGTH = 60;
export type RequestGuestName = (initialName: string) => Promise<string | null>;

export function isValidGuestName(name: string): boolean {
  const normalized = name.trim();
  return normalized.length > 0 && normalized.length <= MAX_GUEST_NAME_LENGTH;
}

export function createContinueAsGuestUseCase(
  profiles: LocalProfileRepository,
  google: GoogleAuthRepository,
  hints: SessionHintRepository
) {
  return async (
    identity: GoogleIdentityEntity | null,
    requestName: RequestGuestName,
    output: SessionOutput
  ) => {
    const existingProfile = await profiles.getGuestProfile();
    const input = await requestName(existingProfile?.displayName ?? "");
    if (input === null) return;
    if (!isValidGuestName(input)) throw new ValidationException("guest-name-invalid");
    await output.suspendAccess();
    try {
      if (identity) await google.signOut();
      await publishProfile(hints, output, await profiles.resumeGuest(input.trim()));
    } catch (error) {
      await output.failAccess(toFailure(error));
      throw error;
    }
  };
}
