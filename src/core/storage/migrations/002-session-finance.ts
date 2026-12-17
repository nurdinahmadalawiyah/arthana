import type { SQLiteDatabase } from "expo-sqlite";

export async function migrateSessionFinance(database: SQLiteDatabase) {
  await database.execAsync(`
    CREATE TABLE budget_periods (
      id TEXT NOT NULL PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id),
      method_id TEXT NOT NULL,
      month_start TEXT NOT NULL,
      planned_income_rp INTEGER NOT NULL CHECK (planned_income_rp > 0),
      created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
      updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
      UNIQUE (user_id, id),
      UNIQUE (user_id, month_start)
    );
    CREATE TABLE budget_limits (
      user_id TEXT NOT NULL REFERENCES users(id),
      budget_period_id TEXT NOT NULL,
      category_id TEXT NOT NULL,
      limit_rp INTEGER NOT NULL CHECK (limit_rp >= 0),
      PRIMARY KEY (user_id, budget_period_id, category_id),
      FOREIGN KEY (user_id, budget_period_id) REFERENCES budget_periods(user_id, id),
      FOREIGN KEY (user_id, category_id) REFERENCES budget_categories(user_id, id)
    );
    CREATE TABLE profile_finance (
      user_id TEXT NOT NULL PRIMARY KEY REFERENCES users(id),
      payload TEXT NOT NULL CHECK (json_valid(payload)),
      updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
    );
    CREATE TABLE pending_account_links (
      user_id TEXT NOT NULL PRIMARY KEY REFERENCES users(id),
      firebase_uid TEXT NOT NULL UNIQUE,
      created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
    );
    DELETE FROM local_session;
  `);
}
