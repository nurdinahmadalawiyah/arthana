import * as SQLite from "expo-sqlite";
import { log } from "@core/logger/logger";

let databasePromise: Promise<SQLite.SQLiteDatabase> | null = null;

async function initializeDatabase(): Promise<SQLite.SQLiteDatabase> {
  try {
    const database = await SQLite.openDatabaseAsync("arthana.db");

    await database.execAsync(`
      PRAGMA journal_mode = WAL;
      PRAGMA foreign_keys = ON;

      CREATE TABLE IF NOT EXISTS category_pockets (
        id INTEGER PRIMARY KEY,
        category_id TEXT NOT NULL,
        name TEXT NOT NULL CHECK (length(trim(name)) > 0),
        funding_source TEXT
      );

      CREATE INDEX IF NOT EXISTS category_pockets_category_id
        ON category_pockets (category_id, id);

      CREATE TABLE IF NOT EXISTS pocket_categories (
        pocket_id INTEGER NOT NULL REFERENCES category_pockets (id) ON DELETE CASCADE,
        category_id TEXT NOT NULL,
        PRIMARY KEY (pocket_id, category_id)
      );

      CREATE INDEX IF NOT EXISTS pocket_categories_category_id
        ON pocket_categories (category_id, pocket_id);

      INSERT OR IGNORE INTO pocket_categories (pocket_id, category_id)
        SELECT id, category_id FROM category_pockets;

      CREATE TABLE IF NOT EXISTS expense_subcategories (
        id INTEGER PRIMARY KEY,
        category_id TEXT NOT NULL,
        name TEXT NOT NULL CHECK (length(trim(name)) > 0),
        name_key TEXT NOT NULL,
        icon_name TEXT,
        UNIQUE (category_id, name_key)
      );
    `);

    const columns = await database.getAllAsync<{ name: string }>(
      "PRAGMA table_info(category_pockets)"
    );
    const existingColumns = new Set(columns.map(({ name }) => name));
    const pocketColumns = [
      ["pocket_type", "TEXT"],
      ["balance", "INTEGER CHECK (balance >= 0)"],
      ["icon_name", "TEXT"],
    ] as const;
    for (const [name, type] of pocketColumns) {
      if (!existingColumns.has(name)) {
        await database.execAsync(`ALTER TABLE category_pockets ADD COLUMN ${name} ${type}`);
      }
    }

    const subcategoryColumns = await database.getAllAsync<{ name: string }>(
      "PRAGMA table_info(expense_subcategories)"
    );
    if (!subcategoryColumns.some(({ name }) => name === "icon_name")) {
      await database.execAsync("ALTER TABLE expense_subcategories ADD COLUMN icon_name TEXT");
    }

    log.info(
      "SQLite database (arthana.db) successfully initialized with WAL mode and Foreign Keys enabled."
    );
    return database;
  } catch (error) {
    databasePromise = null;
    log.error("Failed to initialize SQLite database:", error);
    throw error;
  }
}

export function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  databasePromise ??= initializeDatabase();
  return databasePromise;
}
