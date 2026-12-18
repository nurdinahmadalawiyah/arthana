import type { LocalProfileEntity } from "../entities/local-profile-entity";

export interface LocalProfileRepository {
  getLocalProfile(): Promise<LocalProfileEntity | null>;
  saveGuestProfile(displayName: string): Promise<LocalProfileEntity>;
  connectGoogle(uid: string, displayName: string | null): Promise<LocalProfileEntity>;
  disconnectGoogle(profileId: string): Promise<LocalProfileEntity>;
  setActiveMethod(methodId: string): Promise<void>;
}
