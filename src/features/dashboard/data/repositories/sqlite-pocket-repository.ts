import {
  getProfileDatabase,
  withProfileTransaction,
  type ProfileDatabase,
} from "@/core/storage/database";
import { requireCategoryId } from "@/core/storage/budget-category";
import type { CategorySubPocket, PocketDetailEdits } from "../../domain/categoryDetailConfig";
import type { NewCategoryPocket } from "../../domain/categoryPocket";

import type { PocketRepository } from "../../domain/repositories/pocket-repository";

import type { PocketRow } from "../models/pocket-row";

const POCKET_QUERY = `
  SELECT 'custom-' || pocket.id AS id, pocket.name, pocket.funding_source AS fundingSource,
    pocket.kind AS type, pocket.opening_balance_rp AS balance, pocket.icon_name AS iconName,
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
): Promise<CategorySubPocket[]> {
  const rows = await context.database.getAllAsync<PocketRow>(
    `${POCKET_QUERY}
     ${filter}
     GROUP BY pocket.id
     ORDER BY pocket.id DESC`,
    context.userId,
    ...parameters
  );

  return rows.map(({ categoryIdsJson, iconColor, ...pocket }) => ({
    ...pocket,
    iconColor: iconColor ?? undefined,
    categoryIds: JSON.parse(categoryIdsJson) as string[],
  }));
}

export async function listCategoryPockets(categoryId: string): Promise<CategorySubPocket[]> {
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

export async function listAllCategoryPockets(): Promise<CategorySubPocket[]> {
  return readPockets(await getProfileDatabase());
}

function getStoredPocketId(id: string): string | undefined {
  return /^custom-(-?\d+)$/.exec(id)?.[1];
}

export async function getCategoryPocket(id: string): Promise<CategorySubPocket | null> {
  const storedId = getStoredPocketId(id);
  if (storedId === undefined) return null;

  const [pocket] = await readPockets(await getProfileDatabase(), "AND pocket.id = ?", storedId);
  return pocket ?? null;
}

function validateBalance(balance: number | null | undefined) {
  if (balance != null && (!Number.isSafeInteger(balance) || balance < 0)) {
    throw new RangeError("Pocket balance must be a non-negative integer.");
  }
}

async function resolveCategories(context: ProfileDatabase, categoryKeys: readonly string[]) {
  if (!categoryKeys.length) throw new Error("A pocket requires at least one category.");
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
      `INSERT INTO pockets (user_id, name, kind, opening_balance_rp, icon_name, icon_color)
       VALUES (?, ?, ?, ?, ?, ?)`,
      userId,
      pocket.name.trim(),
      pocket.type,
      pocket.balance,
      pocket.iconName,
      pocket.iconColor ?? null
    );
    await insertMemberships(context, lastInsertRowId, categoryIds);
    return `custom-${lastInsertRowId}`;
  });
}

export async function updateCategoryPocket(id: string, edits: PocketDetailEdits): Promise<void> {
  const storedId = getStoredPocketId(id);
  if (storedId === undefined) throw new Error("Invalid pocket ID.");
  validateBalance(edits.balance);

  await withProfileTransaction(async (context) => {
    const { database, userId } = context;
    const categoryIds =
      edits.categoryIds === undefined
        ? undefined
        : await resolveCategories(context, edits.categoryIds);
    const columns = [
      ["name", edits.name?.trim()],
      ["kind", edits.type],
      ["opening_balance_rp", edits.balance],
      ["icon_name", edits.iconName],
      ["icon_color", edits.iconColor],
    ] as const;
    const updates = columns.filter(([, value]) => value !== undefined);
    const result = await database.runAsync(
      `UPDATE pockets SET updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')${updates.map(([column]) => `, ${column} = ?`).join("")}
       WHERE user_id = ? AND id = ? AND archived_at IS NULL`,
      ...updates.map(([, value]) => value ?? null),
      userId,
      storedId
    );
    if (result.changes !== 1) throw new Error("Pocket is unavailable for the active profile.");

    if (categoryIds) {
      await database.runAsync(
        "DELETE FROM pocket_categories WHERE user_id = ? AND pocket_id = ?",
        userId,
        storedId
      );
      await insertMemberships(context, storedId, categoryIds);
    }
  });
}

export const pocketRepository = {
  listAllCategoryPockets,
  listCategoryPockets,
  getCategoryPocket,
  createCategoryPocket,
  updateCategoryPocket,
} satisfies PocketRepository;
