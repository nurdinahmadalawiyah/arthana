import { AuthenticationException, ConflictException, toFailure } from "@/core/errors";
import type { GoogleIdentityEntity } from "../entities/google-identity-entity";
import type { SessionEntity } from "../entities/session-entity";
import type { LocalProfileRepository } from "../repositories/local-profile-repository";
import type { GoogleAuthRepository } from "../repositories/google-auth-repository";
import { publishProfile, type SessionOutput } from "./session-output";

export type ConfirmAccount = (identity: GoogleIdentityEntity) => Promise<boolean>;
export type GoogleLoginResult = "cancelled" | "connected" | "started";

export function createSignInWithGoogleUseCase(
  profiles: LocalProfileRepository,
  google: GoogleAuthRepository
) {
  return async (
    original: SessionEntity,
    confirm: ConfirmAccount,
    output: SessionOutput
  ): Promise<GoogleLoginResult> => {
    if (original.status === "google") throw new ConflictException("profile-already-linked");

    let recoveryRequired = false;
    try {
      const authenticated = await google.signIn();
      if (!authenticated) return "cancelled";

      const local = await profiles.getLocalProfile();
      if (local?.firebaseUid && local.firebaseUid !== authenticated.uid) {
        throw new ConflictException("profile-already-linked");
      }
      if (local && !local.firebaseUid && !(await confirm(authenticated))) {
        await google.signOut();
        return "cancelled";
      }

      recoveryRequired = true;
      if (!original.profile) await output.suspendAccess();
      if ((await google.getCurrentIdentity())?.uid !== authenticated.uid) {
        throw new AuthenticationException("google-identity-mismatch");
      }

      const profile = await profiles.connectGoogle(authenticated.uid, authenticated.displayName);
      const currentIdentity = await google.getCurrentIdentity();
      if (currentIdentity?.uid !== authenticated.uid) {
        throw new AuthenticationException("google-identity-mismatch");
      }

      await publishProfile(output, profile, currentIdentity);
      return original.profile ? "connected" : "started";
    } catch (error) {
      await google.signOut().catch(() => undefined);
      if (recoveryRequired) await output.failAccess(toFailure(error));
      throw error;
    }
  };
}
