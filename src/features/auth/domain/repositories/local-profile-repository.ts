import type { LocalProfileEntity } from "../entities/local-profile-entity";
import type { PendingAccountLinkEntity } from "../entities/pending-account-link-entity";

export interface LocalProfileRepository {
  getActiveProfile(): Promise<LocalProfileEntity | null>;
  getGuestProfile(): Promise<LocalProfileEntity | null>;
  resumeGuest(displayName: string): Promise<LocalProfileEntity>;
  clearLocalSession(): Promise<void>;
  getPendingLink(uid: string): Promise<PendingAccountLinkEntity | null>;
  isPendingProfile(userId: string): Promise<boolean>;
  getLinkedProfile(uid: string): Promise<LocalProfileEntity | null>;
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
