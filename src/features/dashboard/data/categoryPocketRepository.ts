import { getDatabase } from "@/core/storage/database";
import type { CategorySubPocket } from "../domain/categoryDetailConfig";
import type { NewCategoryPocket } from "../domain/categoryPocket";

export async function listCategoryPockets(categoryId: string): Promise<CategorySubPocket[]> {
  const database = await getDatabase();
  return database.getAllAsync<CategorySubPocket>(
    `SELECT 'custom-' || id AS id, name, funding_source AS fundingSource, pocket_type AS type,
            balance, icon_name AS iconName, 0 AS spent, 0 AS allocated
     FROM category_pockets
     WHERE category_id = ?
     ORDER BY id DESC`,
    categoryId
  );
}

export async function createCategoryPocket(pocket: NewCategoryPocket): Promise<void> {
  if (pocket.balance < 0) throw new RangeError("Pocket balance must be non-negative.");

  const database = await getDatabase();
  await database.runAsync(
    `INSERT INTO category_pockets (category_id, name, pocket_type, balance, icon_name)
     VALUES (?, ?, ?, ?, ?)`,
    pocket.categoryId,
    pocket.name.trim(),
    pocket.type,
    pocket.balance,
    pocket.iconName
  );
}
