export interface LocalProfileEntity {
  id: string;
  displayName: string | null;
  methodId: string | null;
  firebaseUid: string | null;
  onboarded: boolean;
}
