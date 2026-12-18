import type { AppFailure } from "@/core/errors";
import type { GoogleIdentityEntity } from "../entities/google-identity-entity";
import type { LocalProfileEntity } from "../entities/local-profile-entity";
import { profileSession, type SessionEntity } from "../entities/session-entity";

export interface SessionOutput {
  publish(session: SessionEntity, refresh?: boolean): Promise<void>;
  suspendAccess(): Promise<void>;
  failAccess(failure: AppFailure): Promise<void>;
}

export async function publishProfile(
  output: SessionOutput,
  profile: LocalProfileEntity,
  identity: GoogleIdentityEntity | null = null,
  refresh = false
) {
  const session = profileSession(profile, identity);
  await output.publish(session, refresh);
}

export async function publishSignedOut(output: SessionOutput) {
  await output.publish({ status: "signed-out", profile: null });
}
