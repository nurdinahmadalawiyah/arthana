import type { SQLiteDatabase } from "expo-sqlite";

export async function immediateTransaction<T>(
  database: SQLiteDatabase,
  task: () => Promise<T>
): Promise<T> {
  await database.execAsync("BEGIN IMMEDIATE");
  try {
    const result = await task();
    await database.execAsync("COMMIT");
    return result;
  } catch (error) {
    // SQLite may already have rolled back after a failed write.
    await database.execAsync("ROLLBACK").catch(() => undefined);
    throw error;
  }
}
