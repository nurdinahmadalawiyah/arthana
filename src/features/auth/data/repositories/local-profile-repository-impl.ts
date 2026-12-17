import { DatabaseException, withException } from "@/core/errors";
import type { LocalProfileRepository } from "../../domain/repositories/local-profile-repository";
import { toLocalProfileEntity } from "../models/local-profile-model";
import { toPendingAccountLinkEntity } from "../models/pending-account-link-model";
import * as source from "../datasources/sqlite-profile-datasource";

function withProfileDatabase<T>(operation: () => Promise<T>): Promise<T> {
  return withException(
    operation,
    (cause) =>
      new DatabaseException("profile-database-failed", "Unable to access the local profile.", cause)
  );
}

export const localProfileRepositoryImpl: LocalProfileRepository = {
  getActiveProfile: () =>
    withProfileDatabase(async () => {
      const model = await source.getActiveProfile();
      return model ? toLocalProfileEntity(model) : null;
    }),
  getGuestProfile: () =>
    withProfileDatabase(async () => {
      const model = await source.getGuestProfile();
      return model ? toLocalProfileEntity(model) : null;
    }),
  resumeGuest: (displayName) =>
    withProfileDatabase(async () => toLocalProfileEntity(await source.resumeGuest(displayName))),
  clearLocalSession: () => withProfileDatabase(source.clearLocalSession),
  getPendingLink: (uid) =>
    withProfileDatabase(async () => {
      const model = await source.getPendingLink(uid);
      return model ? toPendingAccountLinkEntity(model) : null;
    }),
  isPendingProfile: (id) => withProfileDatabase(() => source.isPendingProfile(id)),
  getLinkedProfile: (uid) =>
    withProfileDatabase(async () => {
      const model = await source.getLinkedProfile(uid);
      return model ? toLocalProfileEntity(model) : null;
    }),
  linkGoogleProfile: (uid, displayName, guestId) =>
    withProfileDatabase(async () =>
      toLocalProfileEntity(await source.linkGoogleProfile(uid, displayName, guestId))
    ),
  resumeGoogleProfile: (uid, id, displayName) =>
    withProfileDatabase(async () =>
      toLocalProfileEntity(await source.resumeGoogleProfile(uid, id, displayName))
    ),
  setActiveMethod: (methodId) => withProfileDatabase(() => source.setActiveMethod(methodId)),
};
