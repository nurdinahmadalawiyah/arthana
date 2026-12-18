import type { SQLiteDatabase } from "expo-sqlite";
import { ConflictException } from "@/core/errors";

export async function migrateSingleLocalProfile(database: SQLiteDatabase): Promise<void> {
  const profiles = await database.getFirstAsync<{ total: number }>(
    "SELECT count(*) AS total FROM users"
  );
  if (profiles && profiles.total > 1) {
    throw new ConflictException("multiple-local-profiles");
  }

  await database.execAsync(`
    CREATE UNIQUE INDEX users_single_local_profile ON users ((1));
    DROP TABLE local_session;
  `);
}
