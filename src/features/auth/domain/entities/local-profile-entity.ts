export interface LocalProfileEntity {
  id: string;
  displayName: string | null;
  useGoogleGreetingName: boolean;
  methodId: string | null;
  firebaseUid: string | null;
  onboarded: boolean;
}
