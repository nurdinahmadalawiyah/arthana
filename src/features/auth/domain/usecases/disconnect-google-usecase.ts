import { toFailure } from "@/core/errors";
import type { SessionEntity } from "../entities/session-entity";
import type { LocalProfileRepository } from "../repositories/local-profile-repository";
import type { GoogleAuthRepository } from "../repositories/google-auth-repository";
import { publishProfile, type SessionOutput } from "./session-output";

export function createDisconnectGoogleUseCase(
  profiles: LocalProfileRepository,
  google: GoogleAuthRepository
) {
  return async (session: SessionEntity, output: SessionOutput) => {
    if (session.status !== "google") return;

    await output.suspendAccess();
    try {
      if (await google.getCurrentIdentity()) await google.signOut();
      await publishProfile(output, await profiles.disconnectGoogle(session.profile.id));
    } catch (error) {
      await output.failAccess(toFailure(error));
      throw error;
    }
  };
}
