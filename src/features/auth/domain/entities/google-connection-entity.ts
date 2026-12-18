import type { GoogleIdentityObservation } from "./google-identity-entity";
import type { LocalProfileEntity } from "./local-profile-entity";

export type GoogleConnection =
  "unlinked" | "checking" | "unavailable" | "reconnect-required" | "connected";

export function verifiedGoogleIdentity(
  profile: LocalProfileEntity | null,
  observation: GoogleIdentityObservation
) {
  return profile?.firebaseUid &&
    observation.status === "available" &&
    observation.identity?.uid === profile.firebaseUid
    ? observation.identity
    : null;
}

export function getGoogleConnection(
  profile: LocalProfileEntity | null,
  observation: GoogleIdentityObservation
): GoogleConnection {
  if (!profile?.firebaseUid) return "unlinked";
  if (verifiedGoogleIdentity(profile, observation)) return "connected";
  return observation.status === "available" ? "reconnect-required" : observation.status;
}
