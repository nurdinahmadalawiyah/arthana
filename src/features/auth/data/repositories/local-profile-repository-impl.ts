import { DatabaseException, withException } from "@/core/errors";
import type { LocalProfileRepository } from "../../domain/repositories/local-profile-repository";
import { toLocalProfileEntity } from "../models/local-profile-model";
import * as source from "../datasources/sqlite-profile-datasource";

function withProfileDatabase<T>(operation: () => Promise<T>): Promise<T> {
  return withException(
    operation,
    (cause) =>
      new DatabaseException("profile-database-failed", "Unable to access the local profile.", cause)
  );
}

export const localProfileRepositoryImpl: LocalProfileRepository = {
  getLocalProfile: () =>
    withProfileDatabase(async () => {
      const model = await source.getLocalProfile();
      return model ? toLocalProfileEntity(model) : null;
    }),
  saveGuestProfile: (displayName) =>
    withProfileDatabase(async () =>
      toLocalProfileEntity(await source.saveGuestProfile(displayName))
    ),
  updateGreetingName: (profileId, nickname, googleUid) =>
    withProfileDatabase(async () =>
      toLocalProfileEntity(await source.updateGreetingName(profileId, nickname, googleUid))
    ),
  connectGoogle: (uid, displayName) =>
    withProfileDatabase(async () =>
      toLocalProfileEntity(await source.connectGoogle(uid, displayName))
    ),
  disconnectGoogle: (profileId) =>
    withProfileDatabase(async () => toLocalProfileEntity(await source.disconnectGoogle(profileId))),
  deleteLocalProfile: (profileId) =>
    withProfileDatabase(() => source.deleteLocalProfile(profileId)),
  setActiveMethod: (methodId) => withProfileDatabase(() => source.setActiveMethod(methodId)),
};
