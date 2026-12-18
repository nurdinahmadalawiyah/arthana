import type { LocalProfileEntity } from "../entities/local-profile-entity";
import type { LocalProfileRepository } from "../repositories/local-profile-repository";

export function createDisconnectGoogleUseCase(profiles: LocalProfileRepository) {
  return async (profile: LocalProfileEntity) =>
    profile.firebaseUid ? profiles.disconnectGoogle(profile.id) : profile;
}
