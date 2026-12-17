import { toFailure } from "@/core/errors";
import type { GoogleIdentityEntity } from "../entities/google-identity-entity";
import type { LocalProfileRepository } from "../repositories/local-profile-repository";
import type { GoogleAuthRepository } from "../repositories/google-auth-repository";
import type { SessionHintRepository } from "../repositories/session-hint-repository";
import { publishProfile, type SessionOutput } from "./session-output";

export function createContinueAsGuestUseCase(
  profiles: LocalProfileRepository,
  google: GoogleAuthRepository,
  hints: SessionHintRepository
) {
  return async (identity: GoogleIdentityEntity | null, output: SessionOutput) => {
    await output.suspendAccess();
    try {
      if (identity) await google.signOut();
      await publishProfile(hints, output, await profiles.resumeGuest());
    } catch (error) {
      await output.failAccess(toFailure(error));
      throw error;
    }
  };
}
