import type {
  GoogleIdentityEntity,
  GoogleIdentityObservation,
} from "../entities/google-identity-entity";

export interface GoogleAuthRepository {
  subscribe(listener: (observation: GoogleIdentityObservation) => void): () => void;
  getCurrentIdentity(): Promise<GoogleIdentityEntity | null>;
  signIn(): Promise<GoogleIdentityEntity | null>;
  signOut(): Promise<void>;
}
