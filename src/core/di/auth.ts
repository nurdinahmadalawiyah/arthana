import { googleAuthRepositoryImpl } from "@/features/auth/data/repositories/google-auth-repository-impl";
import { localProfileRepositoryImpl } from "@/features/auth/data/repositories/local-profile-repository-impl";
import { sessionHintRepositoryImpl } from "@/features/auth/data/repositories/session-hint-repository-impl";
import { createAuthUseCases } from "@/features/auth/domain/usecases";

export const authUseCases = createAuthUseCases({
  profiles: localProfileRepositoryImpl,
  google: googleAuthRepositoryImpl,
  hints: sessionHintRepositoryImpl,
});
