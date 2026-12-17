import type { AppFailure } from "@/core/errors";
import type { GoogleIdentityEntity } from "../entities/google-identity-entity";
import type { LocalProfileEntity } from "../entities/local-profile-entity";
import { profileSession, type SessionEntity } from "../entities/session-entity";
import type { SessionHintRepository } from "../repositories/session-hint-repository";

export interface SessionOutput {
  publish(session: SessionEntity, refresh?: boolean): Promise<void>;
  suspendAccess(): Promise<void>;
  failAccess(failure: AppFailure): Promise<void>;
}

export async function publishProfile(
  hints: SessionHintRepository,
  output: SessionOutput,
  profile: LocalProfileEntity,
  identity: GoogleIdentityEntity | null = null,
  refresh = false
) {
  const session = profileSession(profile, identity);
  await hints.save(profile);
  await output.publish(session, refresh);
}

export async function publishSignedOut(hints: SessionHintRepository, output: SessionOutput) {
  await hints.save(null);
  await output.publish({ status: "signed-out", profile: null });
}
