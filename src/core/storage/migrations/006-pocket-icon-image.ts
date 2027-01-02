import type { SQLiteDatabase } from "expo-sqlite";

export async function migratePocketIconImage(database: SQLiteDatabase): Promise<void> {
  await database.execAsync("ALTER TABLE pockets ADD COLUMN icon_image_base64 TEXT");
}
