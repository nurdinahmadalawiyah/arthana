import type { GoogleIdentityEntity } from "../entities/google-identity-entity";
import type { LocalProfileRepository } from "../repositories/local-profile-repository";
import type { GoogleAuthRepository } from "../repositories/google-auth-repository";
import { publishProfile, publishSignedOut, type SessionOutput } from "./session-output";

export function createRestoreSessionUseCase(
  profiles: LocalProfileRepository,
  google: GoogleAuthRepository
) {
  return async (identity: GoogleIdentityEntity | null, output: SessionOutput) => {
    const profile = await profiles.getLocalProfile();
    if (profile?.firebaseUid && identity?.uid === profile.firebaseUid) {
      await publishProfile(output, profile, identity);
      return;
    }

    // A stale native identity must not be attached to the local profile automatically.
    if (identity) await google.signOut();
    if (!profile) {
      await publishSignedOut(output);
      return;
    }

    const local = profile.firebaseUid ? await profiles.disconnectGoogle(profile.id) : profile;
    await publishProfile(output, local);
  };
}
