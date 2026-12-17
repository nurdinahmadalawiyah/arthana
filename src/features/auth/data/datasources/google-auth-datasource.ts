import { ConfigurationException } from "@/core/errors";
import type { GoogleIdentityModel } from "../models/google-identity-model";

export interface GoogleAuthDataSource {
  subscribe(listener: (identity: GoogleIdentityModel | null) => void): () => void;
  getCurrentIdentity(): Promise<GoogleIdentityModel | null>;
  signIn(): Promise<GoogleIdentityModel | null>;
  signOut(): Promise<void>;
}

// Web does not have access to the native Google SDK.
export const googleAuthDataSource: GoogleAuthDataSource = {
  subscribe(listener) {
    listener(null);
    return () => {};
  },
  async getCurrentIdentity() {
    return null;
  },
  async signIn() {
    throw new ConfigurationException("google-sdk-unavailable");
  },
  async signOut() {},
};
