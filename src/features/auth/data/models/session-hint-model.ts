import type { LocalProfileEntity } from "../../domain/entities/local-profile-entity";

export interface SessionHintModel {
  profileId: string;
  onboarded: boolean;
}

export function toSessionHintModel(profile: LocalProfileEntity): SessionHintModel {
  return { profileId: profile.id, onboarded: profile.onboarded };
}
