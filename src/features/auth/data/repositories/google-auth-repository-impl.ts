import type { GoogleAuthRepository } from "../../domain/repositories/google-auth-repository";
import { googleAuthDataSource } from "../datasources/google-auth-datasource";

export const googleAuthRepositoryImpl: GoogleAuthRepository = googleAuthDataSource;
