export interface GoogleIdentityEntity {
  uid: string;
  displayName: string | null;
  email: string | null;
  photoUrl: string | null;
}

export type GoogleIdentityObservation =
  | { status: "checking" }
  | { status: "unavailable" }
  | { status: "available"; identity: GoogleIdentityEntity | null };
