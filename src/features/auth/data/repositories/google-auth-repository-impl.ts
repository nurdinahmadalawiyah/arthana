import type { GoogleAuthRepository } from "../../domain/repositories/google-auth-repository";
import { googleAuthDataSource } from "@/features/auth/data/datasources/google-auth-datasource";
import { toGoogleIdentityEntity } from "../models/google-identity-model";

export const googleAuthRepositoryImpl: GoogleAuthRepository = {
  subscribe(listener) {
    return googleAuthDataSource.subscribe((model) =>
      listener(model ? toGoogleIdentityEntity(model) : null)
    );
  },
  async getCurrentIdentity() {
    const model = await googleAuthDataSource.getCurrentIdentity();
    return model ? toGoogleIdentityEntity(model) : null;
  },
  async signIn() {
    const model = await googleAuthDataSource.signIn();
    return model ? toGoogleIdentityEntity(model) : null;
  },
  signOut: () => googleAuthDataSource.signOut(),
};
