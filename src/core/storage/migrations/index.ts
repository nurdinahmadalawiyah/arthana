import type { SQLiteDatabase } from "expo-sqlite";
import { immediateTransaction } from "../transaction";
import { migrateInitialSchema } from "./001-initial-schema";

import { migrateFinanceLedger } from "./002-normalize-finance";
import { migrateSingleLocalProfile } from "./003-single-local-profile";

import { migrateGreetingNamePreference } from "./004-greeting-name-preference";
import { migrateGoalArchive } from "./005-goal-archive";
import { migratePocketIconImage } from "./006-pocket-icon-image";
import { migrateNextBudgetTemplate } from "./007-next-budget-template";

const migrations = [
  migrateInitialSchema,
  migrateFinanceLedger,
  migrateSingleLocalProfile,
  migrateGreetingNamePreference,
  migrateGoalArchive,
  migratePocketIconImage,
  migrateNextBudgetTemplate,
];
export const DATABASE_SCHEMA_VERSION = migrations.length;

export async function migrateDatabase(database: SQLiteDatabase): Promise<void> {
  const foreignKeys = await database.getFirstAsync<{ foreign_keys: number }>("PRAGMA foreign_keys");
  if (foreignKeys?.foreign_keys !== 1) throw new Error("Migration requires foreign keys.");

  await immediateTransaction(database, async () => {
    const row = await database.getFirstAsync<{ user_version: number }>("PRAGMA user_version");
    if (!row || row.user_version > DATABASE_SCHEMA_VERSION || row.user_version < 0) {
      throw new Error("Unsupported database schema version.");
    }

    for (let version = row.user_version; version < DATABASE_SCHEMA_VERSION; version++) {
      await migrations[version](database);
      const violations = await database.getAllAsync("PRAGMA foreign_key_check");
      if (violations.length) throw new Error("Database migration violated foreign keys.");
      await database.execAsync(`PRAGMA user_version = ${version + 1}`);
    }
  });
}
