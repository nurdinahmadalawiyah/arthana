import type { SQLiteDatabase } from "expo-sqlite";

export async function migrateNextBudgetTemplate(database: SQLiteDatabase): Promise<void> {
  // NULL preserves the fact that earlier periods did not track method changes for rollover.
  await database.execAsync(`
    ALTER TABLE budget_periods ADD COLUMN use_template_for_next_period INTEGER
      CHECK (use_template_for_next_period IN (0, 1));
  `);
}
