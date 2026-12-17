import { toFailure } from "@/core/errors";
import type { GoogleIdentityEntity } from "../entities/google-identity-entity";
import type { SessionEntity } from "../entities/session-entity";
import type { LocalProfileRepository } from "../repositories/local-profile-repository";
import type { GoogleAuthRepository } from "../repositories/google-auth-repository";
import type { SessionHintRepository } from "../repositories/session-hint-repository";
import { publishSignedOut, type SessionOutput } from "./session-output";

export function createSignOutUseCase(
  profiles: LocalProfileRepository,
  google: GoogleAuthRepository,
  hints: SessionHintRepository
) {
  return async (
    session: SessionEntity,
    identity: GoogleIdentityEntity | null,
    output: SessionOutput
  ) => {
    await output.suspendAccess();
    try {
      await profiles.clearLocalSession();
      if (session.status === "google" || identity) await google.signOut();
      await publishSignedOut(hints, output);
    } catch (error) {
      await output.failAccess(toFailure(error));
      throw error;
    }
  };
}
