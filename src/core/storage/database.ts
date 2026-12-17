import {
  AuthenticationException,
  ConflictException,
  DatabaseException,
  normalizeException,
  toFailure,
} from "@/core/errors";
import * as SQLite from "expo-sqlite";
import { log } from "@core/logger/logger";
import { DATABASE_SCHEMA_VERSION, migrateDatabase } from "./migrations";
import { immediateTransaction } from "./transaction";

const DATABASE_NAME = "arthana.db";
let databasePromise: Promise<SQLite.SQLiteDatabase> | null = null;
let pendingWrites = Promise.resolve();

async function configureConnection(database: SQLite.SQLiteDatabase) {
  await database.execAsync("PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 5000;");
  const row = await database.getFirstAsync<{ foreign_keys: number }>("PRAGMA foreign_keys");
  if (row?.foreign_keys !== 1)
    throw new DatabaseException("foreign-keys-disabled", "Could not enable SQLite foreign keys.");
}

async function initializeDatabase(): Promise<SQLite.SQLiteDatabase> {
  const database = await SQLite.openDatabaseAsync(DATABASE_NAME);
  try {
    await configureConnection(database);
    await database.execAsync("PRAGMA journal_mode = WAL");
    await migrateDatabase(database);
    log.info(`SQLite database initialized at schema version ${DATABASE_SCHEMA_VERSION}.`);
    return database;
  } catch (error) {
    await database.closeAsync().catch(() => undefined);
    throw error;
  }
}

export function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  databasePromise ??= initializeDatabase().catch((error) => {
    databasePromise = null;
    const exception = normalizeException(
      error,
      (cause) => new DatabaseException("database-initialization-failed", undefined, cause)
    );
    log.error("Failed to initialize SQLite database:", toFailure(exception));
    throw exception;
  });
  return databasePromise;
}

async function requireActiveUserId(database: SQLite.SQLiteDatabase): Promise<string> {
  const session = await database.getFirstAsync<{ user_id: string }>(
    `SELECT session.user_id FROM local_session AS session
     JOIN users ON users.id = session.user_id WHERE session.id = 1`
  );
  if (!session)
    throw new AuthenticationException(
      "active-profile-required",
      "An active local profile is required."
    );
  return session.user_id;
}

export interface ProfileDatabase {
  database: SQLite.SQLiteDatabase;
  userId: string;
}

export async function getProfileDatabase(): Promise<ProfileDatabase> {
  const database = await getDatabase();
  return { database, userId: await requireActiveUserId(database) };
}

export async function withDatabaseTransaction<T>(
  task: (database: SQLite.SQLiteDatabase) => Promise<T>
): Promise<T> {
  await getDatabase();
  const write = pendingWrites.then(async () => {
    const database = await SQLite.openDatabaseAsync(DATABASE_NAME, { useNewConnection: true });
    try {
      await configureConnection(database);
      return await immediateTransaction(database, () => task(database));
    } finally {
      await database.closeAsync();
    }
  });
  pendingWrites = write.then(
    () => undefined,
    () => undefined
  );
  return write;
}

export async function withProfileTransaction<T>(
  task: (context: ProfileDatabase) => Promise<T>
): Promise<T> {
  const { userId } = await getProfileDatabase();
  return withDatabaseTransaction(async (database) => {
    if ((await requireActiveUserId(database)) !== userId) {
      throw new ConflictException(
        "active-profile-changed",
        "The active profile changed before the write."
      );
    }
    return task({ database, userId });
  });
}
