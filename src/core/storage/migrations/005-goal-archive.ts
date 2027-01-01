import type { SQLiteDatabase } from "expo-sqlite";

export async function migrateGoalArchive(database: SQLiteDatabase): Promise<void> {
  await database.execAsync("ALTER TABLE goals ADD COLUMN archived_on TEXT");
}
