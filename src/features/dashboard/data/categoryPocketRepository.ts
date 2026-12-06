import { getDatabase } from "@/core/storage/database";
import type { CategorySubPocket } from "../domain/categoryDetailConfig";
import type { NewCategoryPocket } from "../domain/categoryPocket";

export async function listCategoryPockets(categoryId: string): Promise<CategorySubPocket[]> {
  const database = await getDatabase();
  return database.getAllAsync<CategorySubPocket>(
    `SELECT 'custom-' || pocket.id AS id, pocket.name, pocket.funding_source AS fundingSource,
            pocket.pocket_type AS type, pocket.balance, pocket.icon_name AS iconName,
            0 AS spent, 0 AS allocated
     FROM pocket_categories AS membership
     JOIN category_pockets AS pocket ON pocket.id = membership.pocket_id
     WHERE membership.category_id = ?
     ORDER BY pocket.id DESC`,
    categoryId
  );
}

export async function createCategoryPocket(pocket: NewCategoryPocket): Promise<string> {
  if (pocket.balance < 0) throw new RangeError("Pocket balance must be non-negative.");
  const categoryIds = [...new Set(pocket.categoryIds)];
  const [legacyCategoryId] = categoryIds;
  if (!legacyCategoryId) throw new Error("A pocket requires at least one category.");

  const database = await getDatabase();
  let pocketId: number | undefined;
  await database.withExclusiveTransactionAsync(async (transaction) => {
    const { lastInsertRowId } = await transaction.runAsync(
      `INSERT INTO category_pockets (category_id, name, pocket_type, balance, icon_name)
       VALUES (?, ?, ?, ?, ?)`,
      legacyCategoryId,
      pocket.name.trim(),
      pocket.type,
      pocket.balance,
      pocket.iconName
    );
    for (const categoryId of categoryIds) {
      await transaction.runAsync(
        "INSERT INTO pocket_categories (pocket_id, category_id) VALUES (?, ?)",
        lastInsertRowId,
        categoryId
      );
    }
    pocketId = lastInsertRowId;
  });

  if (pocketId === undefined) throw new Error("The created pocket ID is unavailable.");
  return `custom-${pocketId}`;
}
