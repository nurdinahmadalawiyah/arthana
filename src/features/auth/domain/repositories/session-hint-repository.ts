import type { LocalProfileEntity } from "../entities/local-profile-entity";

export interface SessionHintRepository {
  save(profile: LocalProfileEntity | null): Promise<void>;
}
