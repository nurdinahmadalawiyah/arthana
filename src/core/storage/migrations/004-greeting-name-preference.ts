import type { SQLiteDatabase } from "expo-sqlite";

export async function migrateGreetingNamePreference(database: SQLiteDatabase): Promise<void> {
  await database.execAsync(`
    ALTER TABLE users ADD COLUMN use_google_greeting_name INTEGER NOT NULL DEFAULT 0
      CHECK (use_google_greeting_name IN (0, 1)
        AND (use_google_greeting_name = 0 OR firebase_uid IS NOT NULL));
  `);
}
