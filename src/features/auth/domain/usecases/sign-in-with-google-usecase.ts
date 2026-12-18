import { AuthenticationException, ConflictException, toFailure } from "@/core/errors";
import type { GoogleIdentityEntity } from "../entities/google-identity-entity";
import type { SessionEntity } from "../entities/session-entity";
import type { LocalProfileRepository } from "../repositories/local-profile-repository";
import type { GoogleAuthRepository } from "../repositories/google-auth-repository";
import { publishProfile, publishSignedOut, type SessionOutput } from "./session-output";

export type ConfirmAccount = (
  kind: "link" | "switch",
  identity: GoogleIdentityEntity
) => Promise<boolean>;
export type GoogleLoginResult = "cancelled" | "linked" | "switched";

export function createSignInWithGoogleUseCase(
  profiles: LocalProfileRepository,
  google: GoogleAuthRepository
) {
  return async (
    original: SessionEntity,
    confirm: ConfirmAccount,
    output: SessionOutput
  ): Promise<GoogleLoginResult> => {
    const guest = original.status === "guest" ? original.profile : null;
    let mutationStarted = false;
    let switching = false;
    let committed = false;
    try {
      const authenticated = await google.signIn();
      if (!authenticated) return "cancelled";
      const knownProfile = await profiles.getGoogleProfile(authenticated.uid);
      if (knownProfile && knownProfile.firebaseUid !== authenticated.uid)
        throw new ConflictException("profile-ownership-conflict");
      const knownId = knownProfile?.id;

      if (guest) {
        const confirmation = knownId ? (knownId !== guest.id ? "switch" : null) : "link";
        if (confirmation && !(await confirm(confirmation, authenticated))) {
          await google.signOut();
          return "cancelled";
        }
      }

      switching = !guest || (knownId !== undefined && guest.id !== knownId);
      if (switching) await output.suspendAccess();
      if ((await google.getCurrentIdentity())?.uid !== authenticated.uid)
        throw new AuthenticationException("google-identity-mismatch");
      mutationStarted = true;
      const profile = knownId
        ? await profiles.resumeGoogleProfile(authenticated.uid, knownId, authenticated.displayName)
        : await profiles.linkGoogleProfile(authenticated.uid, authenticated.displayName, guest?.id);
      committed = true;
      const currentIdentity = await google.getCurrentIdentity();
      if (currentIdentity?.uid !== authenticated.uid)
        throw new AuthenticationException("google-identity-mismatch");
      await publishProfile(output, profile, currentIdentity);
      return switching ? "switched" : "linked";
    } catch (error) {
      await google.signOut().catch(() => undefined);
      if (switching || mutationStarted) {
        try {
          const active =
            !switching && !committed && guest ? await profiles.getActiveProfile() : null;
          const keepGuest = active && active.id === guest?.id && !active.firebaseUid;
          if (!keepGuest) {
            await profiles.clearLocalSession();
            await publishSignedOut(output);
          }
        } catch (cleanupError) {
          await output.failAccess(toFailure(cleanupError));
        }
      }
      throw error;
    }
  };
}
