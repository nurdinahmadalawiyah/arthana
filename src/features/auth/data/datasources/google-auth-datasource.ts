import { ConfigurationException } from "@/core/errors";
import type {
  GoogleIdentityModel,
  GoogleIdentityObservationModel,
} from "../models/google-identity-model";

export interface GoogleAuthDataSource {
  subscribe(listener: (observation: GoogleIdentityObservationModel) => void): () => void;
  getCurrentIdentity(): Promise<GoogleIdentityModel | null>;
  signIn(): Promise<GoogleIdentityModel | null>;
  signOut(): Promise<void>;
}

// Web does not have access to the native Google SDK.
export const googleAuthDataSource: GoogleAuthDataSource = {
  subscribe(listener) {
    listener({ status: "unavailable" });
    return () => {};
  },
  async getCurrentIdentity() {
    throw new ConfigurationException("google-sdk-unavailable");
  },
  async signIn() {
    throw new ConfigurationException("google-sdk-unavailable");
  },
  async signOut() {
    throw new ConfigurationException("google-sdk-unavailable");
  },
};
