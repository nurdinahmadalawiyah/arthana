import type { LocalProfileEntity } from "../entities/local-profile-entity";

export interface LocalProfileRepository {
  getActiveProfile(): Promise<LocalProfileEntity | null>;
  getGuestProfile(): Promise<LocalProfileEntity | null>;
  resumeGuest(displayName: string): Promise<LocalProfileEntity>;
  clearLocalSession(): Promise<void>;
  getGoogleProfile(uid: string): Promise<LocalProfileEntity | null>;
  linkGoogleProfile(
    uid: string,
    displayName: string | null,
    guestId?: string
  ): Promise<LocalProfileEntity>;
  resumeGoogleProfile(
    uid: string,
    id: string,
    displayName: string | null
  ): Promise<LocalProfileEntity>;
  setActiveMethod(methodId: string): Promise<void>;
}
