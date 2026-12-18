import { ValidationException, DatabaseException, withException } from "@/core/errors";
import {
  getProfileDatabase,
  withProfileTransaction,
  type ProfileDatabase,
} from "@/core/storage/database";
import { requireCategoryId } from "@/core/storage/budget-category";
import type { PocketEntity } from "../../domain/entities/pocket-entity";
import type { NewCategoryPocket } from "../../domain/pocket-config";

import type { PocketRepository } from "../../domain/repositories/pocket-repository";

import { toPocketEntity, type PocketModel } from "../models/pocket-model";

const POCKET_QUERY = `
  SELECT 'custom-' || pocket.id AS id, pocket.name, pocket.funding_source AS fundingSource,
    pocket.kind AS type, pocket.balance_rp AS balance, pocket.reserved_savings_rp AS reservedSavings, pocket.icon_name AS iconName,
    pocket.icon_color AS iconColor, 0 AS spent, 0 AS allocated,
    json_group_array(category.category_key) FILTER (WHERE category.id IS NOT NULL) AS categoryIdsJson
  FROM pockets AS pocket
  LEFT JOIN pocket_categories AS membership
    ON membership.user_id = pocket.user_id AND membership.pocket_id = pocket.id
  LEFT JOIN budget_categories AS category
    ON category.user_id = membership.user_id AND category.id = membership.category_id
  WHERE pocket.user_id = ? AND pocket.archived_at IS NULL`;

async function readPockets(
  context: ProfileDatabase,
  filter: string = "",
  ...parameters: string[]
): Promise<PocketEntity[]> {
  const rows = await context.database.getAllAsync<PocketModel>(
    `${POCKET_QUERY}
     ${filter}
     GROUP BY pocket.id
     ORDER BY pocket.id DESC`,
    context.userId,
    ...parameters
  );

  return rows.map(toPocketEntity);
}

export async function listCategoryPockets(categoryId: string): Promise<PocketEntity[]> {
  return readPockets(
    await getProfileDatabase(),
    `AND EXISTS (
       SELECT 1 FROM pocket_categories AS selected
       JOIN budget_categories AS selected_category
         ON selected_category.user_id = selected.user_id AND selected_category.id = selected.category_id
       WHERE selected.user_id = pocket.user_id AND selected.pocket_id = pocket.id
         AND selected_category.category_key = ? AND selected_category.archived_at IS NULL
     )`,
    categoryId
  );
}

export async function listAllCategoryPockets(): Promise<PocketEntity[]> {
  return readPockets(await getProfileDatabase());
}

function getStoredPocketId(id: string): string | undefined {
  return /^custom-(-?\d+)$/.exec(id)?.[1];
}

export async function getCategoryPocket(id: string): Promise<PocketEntity | null> {
  const storedId = getStoredPocketId(id);
  if (storedId === undefined) return null;

  const [pocket] = await readPockets(await getProfileDatabase(), "AND pocket.id = ?", storedId);
  return pocket ?? null;
}

function validateBalance(balance: number | null | undefined) {
  if (balance != null && (!Number.isSafeInteger(balance) || balance < 0)) {
    throw new ValidationException("invalid-pocket-balance");
  }
}

async function resolveCategories(context: ProfileDatabase, categoryKeys: readonly string[]) {
  if (!categoryKeys.length) throw new ValidationException("pocket-category-required");
  const categoryIds: string[] = [];
  for (const key of new Set(categoryKeys)) {
    categoryIds.push(await requireCategoryId(context, key));
  }
  return categoryIds;
}

async function insertMemberships(
  { database, userId }: ProfileDatabase,
  pocketId: string | number,
  categoryIds: readonly string[]
) {
  for (const categoryId of categoryIds) {
    await database.runAsync(
      "INSERT INTO pocket_categories (user_id, pocket_id, category_id) VALUES (?, ?, ?)",
      userId,
      pocketId,
      categoryId
    );
  }
}

export async function createCategoryPocket(pocket: NewCategoryPocket): Promise<string> {
  validateBalance(pocket.balance);
  return withProfileTransaction(async (context) => {
    const { database, userId } = context;
    const categoryIds = await resolveCategories(context, pocket.categoryIds);
    const { lastInsertRowId } = await database.runAsync(
      `INSERT INTO pockets (user_id, name, kind, opening_balance_rp, balance_rp, icon_name, icon_color)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      userId,
      pocket.name.trim(),
      pocket.type,
      pocket.balance,
      pocket.balance,
      pocket.iconName,
      pocket.iconColor ?? null
    );
    await insertMemberships(context, lastInsertRowId, categoryIds);
    return `custom-${lastInsertRowId}`;
  });
}

const withDatabase = <T>(operation: () => Promise<T>) =>
  withException(
    operation,
    (cause) => new DatabaseException("pocket-database-failed", undefined, cause)
  );

export const pocketRepositoryImpl = {
  listAllCategoryPockets: () => withDatabase(listAllCategoryPockets),
  listCategoryPockets: (id) => withDatabase(() => listCategoryPockets(id)),
  getCategoryPocket: (id) => withDatabase(() => getCategoryPocket(id)),
  createCategoryPocket: (pocket) => withDatabase(() => createCategoryPocket(pocket)),
} satisfies PocketRepository;
