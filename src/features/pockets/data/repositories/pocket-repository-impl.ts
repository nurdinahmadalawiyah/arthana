import { DatabaseException, withException } from "@/core/errors";
import type { PocketRepository } from "../../domain/repositories/pocket-repository";
import { toPocketEntity } from "../models/pocket-model";
import * as source from "../datasources/pocket-datasource";

const withDatabase = <T>(operation: () => Promise<T>) =>
  withException(
    operation,
    (cause) => new DatabaseException("pocket-database-failed", undefined, cause)
  );

export const pocketRepositoryImpl = {
  listAllCategoryPockets: () =>
    withDatabase(async () => (await source.listAllCategoryPockets()).map(toPocketEntity)),
  listCategoryPockets: (id) =>
    withDatabase(async () => (await source.listCategoryPockets(id)).map(toPocketEntity)),
  getCategoryPocket: (id) =>
    withDatabase(async () => {
      const row = await source.getCategoryPocket(id);
      return row ? toPocketEntity(row) : null;
    }),
  createCategoryPocket: (pocket, profileId) =>
    withDatabase(() => source.createCategoryPocket(pocket, profileId)),
} satisfies PocketRepository;
