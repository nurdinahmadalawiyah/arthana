import { AuthenticationException, ConflictException } from "@/core/errors";
import type { GoogleIdentityEntity } from "../entities/google-identity-entity";
import type { LocalProfileEntity } from "../entities/local-profile-entity";
import type { LocalProfileRepository } from "../repositories/local-profile-repository";
import type { GoogleAuthRepository } from "../repositories/google-auth-repository";

export function requiresGoogleLinkConfirmation(
  profile: LocalProfileEntity | null,
  identity: GoogleIdentityEntity
): boolean {
  if (profile?.firebaseUid && profile.firebaseUid !== identity.uid) {
    throw new ConflictException("profile-already-linked");
  }
  return !!profile && !profile.firebaseUid;
}

export function createSignInWithGoogleUseCase(
  profiles: LocalProfileRepository,
  google: GoogleAuthRepository
) {
  return async (identity: GoogleIdentityEntity, signal: AbortSignal) => {
    const current = await google.getCurrentIdentity();
    if (signal.aborted) return null;
    if (current?.uid !== identity.uid) {
      throw new AuthenticationException("google-identity-mismatch");
    }
    return profiles.connectGoogle(current.uid, current.displayName);
  };
}
