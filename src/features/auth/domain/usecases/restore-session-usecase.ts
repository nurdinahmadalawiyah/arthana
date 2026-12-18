import type { GoogleIdentityEntity } from "../entities/google-identity-entity";
import type { LocalProfileRepository } from "../repositories/local-profile-repository";
import type { GoogleAuthRepository } from "../repositories/google-auth-repository";
import { publishProfile, publishSignedOut, type SessionOutput } from "./session-output";

export function createRestoreSessionUseCase(
  profiles: LocalProfileRepository,
  google: GoogleAuthRepository
) {
  return async (identity: GoogleIdentityEntity | null, output: SessionOutput) => {
    const profile = await profiles.getActiveProfile();
    if (profile?.firebaseUid && identity?.uid === profile.firebaseUid) {
      await publishProfile(output, profile, identity);
      return;
    }
    if (identity) await google.signOut();
    if (profile && !profile.firebaseUid) {
      await publishProfile(output, profile);
    } else {
      await profiles.clearLocalSession();
      await publishSignedOut(output);
    }
  };
}
