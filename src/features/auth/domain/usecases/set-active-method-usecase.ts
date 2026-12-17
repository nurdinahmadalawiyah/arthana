import type { LocalProfileRepository } from "../repositories/local-profile-repository";

export function createSetActiveMethodUseCase(profiles: LocalProfileRepository) {
  return (methodId: string) => profiles.setActiveMethod(methodId);
}
