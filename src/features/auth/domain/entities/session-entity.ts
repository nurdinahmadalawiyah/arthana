import { AuthenticationException } from "@/core/errors";
import type { GoogleIdentityEntity } from "./google-identity-entity";
import type { LocalProfileEntity } from "./local-profile-entity";

export type SessionEntity =
  | { status: "signed-out"; profile: null }
  | { status: "guest"; profile: LocalProfileEntity }
  | { status: "google"; profile: LocalProfileEntity; identity: GoogleIdentityEntity };

export function profileSession(
  profile: LocalProfileEntity,
  identity: GoogleIdentityEntity | null
): SessionEntity {
  if (!profile.firebaseUid) return { status: "guest", profile };
  if (identity?.uid !== profile.firebaseUid)
    throw new AuthenticationException("google-identity-mismatch");
  return { status: "google", profile, identity };
}
