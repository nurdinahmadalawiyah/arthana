import { googleAuthRepositoryImpl } from "@/features/auth/data/repositories/google-auth-repository-impl";
import { localProfileRepositoryImpl } from "@/features/auth/data/repositories/local-profile-repository-impl";
import { createAuthUseCases } from "@/features/auth/domain/usecases";

export const authUseCases = createAuthUseCases({
  profiles: localProfileRepositoryImpl,
  google: googleAuthRepositoryImpl,
});
