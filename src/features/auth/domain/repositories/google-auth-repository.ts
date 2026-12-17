import type { GoogleIdentityEntity } from "../entities/google-identity-entity";

export interface GoogleAuthRepository {
  subscribe(listener: (identity: GoogleIdentityEntity | null) => void): () => void;
  getCurrentIdentity(): Promise<GoogleIdentityEntity | null>;
  signIn(): Promise<GoogleIdentityEntity | null>;
  signOut(): Promise<void>;
}
