import type { GoogleIdentityEntity } from "../entities/google-identity-entity";
import type { LocalProfileRepository } from "../repositories/local-profile-repository";
import type { GoogleAuthRepository } from "../repositories/google-auth-repository";
import type { SessionHintRepository } from "../repositories/session-hint-repository";
import { publishProfile, publishSignedOut, type SessionOutput } from "./session-output";

export function createRestoreSessionUseCase(
  profiles: LocalProfileRepository,
  google: GoogleAuthRepository,
  hints: SessionHintRepository
) {
  return async (identity: GoogleIdentityEntity | null, output: SessionOutput) => {
    const profile = await profiles.getActiveProfile();
    if (profile?.firebaseUid && identity?.uid === profile.firebaseUid) {
      await publishProfile(hints, output, profile, identity);
      return;
    }
    if (identity && !profile?.firebaseUid) {
      const pending = await profiles.getPendingLink(identity.uid);
      if (
        pending &&
        (!profile || profile.id === pending.userId) &&
        !(await profiles.getLinkedProfile(identity.uid))
      ) {
        await publishProfile(
          hints,
          output,
          await profiles.resumeGoogleProfile(identity.uid, pending.userId, identity.displayName),
          identity
        );
        return;
      }
    }
    if (identity) await google.signOut();
    if (profile && !profile.firebaseUid && !(await profiles.isPendingProfile(profile.id))) {
      await publishProfile(hints, output, profile);
    } else {
      await profiles.clearLocalSession();
      await publishSignedOut(hints, output);
    }
  };
}
