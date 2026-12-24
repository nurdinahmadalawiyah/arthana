import type { SQLiteDatabase } from "expo-sqlite";

export async function migrateInitialSchema(database: SQLiteDatabase): Promise<void> {
  await database.execAsync(`
    CREATE TABLE users (
      id TEXT NOT NULL PRIMARY KEY,
      display_name TEXT,
      active_method_id TEXT,
      firebase_uid TEXT CHECK (firebase_uid IS NULL OR length(trim(firebase_uid)) > 0),
      firebase_linked_at TEXT,
      created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
      updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
    );

    CREATE UNIQUE INDEX users_firebase_uid_unique ON users (firebase_uid);

    CREATE TABLE local_session (
      id INTEGER NOT NULL PRIMARY KEY CHECK (id = 1),
      user_id TEXT NOT NULL REFERENCES users(id)
    );

    CREATE TABLE budget_categories (
      id TEXT NOT NULL PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id),
      category_key TEXT NOT NULL,
      template_item_id TEXT,
      name TEXT NOT NULL,
      kind TEXT NOT NULL CHECK (kind IN ('spending', 'saving', 'investing')),
      icon_name TEXT,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
      updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
      archived_at TEXT,
      UNIQUE (user_id, id),
      UNIQUE (user_id, category_key)
    );
    CREATE UNIQUE INDEX budget_categories_active_template
      ON budget_categories (user_id, template_item_id)
      WHERE archived_at IS NULL AND template_item_id IS NOT NULL;

    CREATE TABLE pockets (
      id INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
      user_id TEXT NOT NULL REFERENCES users(id),
      name TEXT NOT NULL CHECK (length(trim(name)) > 0),
      kind TEXT,
      funding_source TEXT,
      opening_balance_rp INTEGER CHECK (opening_balance_rp >= 0),
      icon_name TEXT,
      icon_color TEXT,
      created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
      updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
      archived_at TEXT,
      UNIQUE (user_id, id)
    );

    CREATE TABLE pocket_categories (
      user_id TEXT NOT NULL REFERENCES users(id),
      pocket_id INTEGER NOT NULL,
      category_id TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
      updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
      PRIMARY KEY (user_id, pocket_id, category_id),
      FOREIGN KEY (user_id, pocket_id) REFERENCES pockets(user_id, id) ON DELETE CASCADE,
      FOREIGN KEY (user_id, category_id) REFERENCES budget_categories(user_id, id)
    );
    CREATE INDEX pocket_categories_owner_category
      ON pocket_categories (user_id, category_id, pocket_id);

    CREATE TABLE expense_subcategories (
      id INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
      user_id TEXT NOT NULL REFERENCES users(id),
      category_id TEXT NOT NULL,
      name TEXT NOT NULL CHECK (length(trim(name)) > 0),
      name_key TEXT NOT NULL,
      icon_name TEXT,
      created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
      updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
      archived_at TEXT,
      UNIQUE (user_id, id),
      UNIQUE (user_id, category_id, id),
      FOREIGN KEY (user_id, category_id) REFERENCES budget_categories(user_id, id)
    );
    CREATE UNIQUE INDEX expense_subcategories_active_name
      ON expense_subcategories (user_id, category_id, name_key) WHERE archived_at IS NULL;
    CREATE INDEX expense_subcategories_owner_category
      ON expense_subcategories (user_id, category_id, id);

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
  `);
}
