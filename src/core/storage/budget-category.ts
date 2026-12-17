import type { ProfileDatabase } from "./database";

export async function requireCategoryId(
  { database, userId }: ProfileDatabase,
  categoryKey: string
): Promise<string> {
  const category = await database.getFirstAsync<{ id: string }>(
    `SELECT id FROM budget_categories
     WHERE user_id = ? AND category_key = ? AND archived_at IS NULL`,
    userId,
    categoryKey
  );
  if (!category) throw new Error("Category is unavailable for the active profile.");
  return category.id;
}
