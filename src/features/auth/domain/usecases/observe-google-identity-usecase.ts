import type { GoogleIdentityEntity } from "../entities/google-identity-entity";
import type { GoogleAuthRepository } from "../repositories/google-auth-repository";

export function createObserveGoogleIdentityUseCase(google: GoogleAuthRepository) {
  return (listener: (identity: GoogleIdentityEntity | null) => void) => google.subscribe(listener);
}
