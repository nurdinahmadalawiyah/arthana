import type { SQLiteDatabase } from "expo-sqlite";

const SCHEMA = `
  CREATE TABLE users (
    id TEXT NOT NULL PRIMARY KEY,
    display_name TEXT,
    active_method_id TEXT,
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
    updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
  );

  CREATE TABLE account_links (
    user_id TEXT NOT NULL PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    firebase_uid TEXT NOT NULL UNIQUE CHECK (length(trim(firebase_uid)) > 0),
    linked_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
  );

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
`;

const INITIAL_CATEGORIES = [
  ["essential-needs", "Kebutuhan", "spending", "transactionsOutline"],
  ["lifestyle-wants", "Gaya hidup", "spending", "shoppingBag"],
  ["saving-investing", "Tabungan & investasi", "saving", "trendingUp"],
] as const;

async function createMigrationGuest(database: SQLiteDatabase): Promise<string> {
  const profile = await database.getFirstAsync<{ id: string }>(`
    SELECT lower(hex(randomblob(4)) || '-' || hex(randomblob(2)) || '-4' ||
      substr(hex(randomblob(2)), 2) || '-' ||
      substr('89ab', 1 + abs(random() % 4), 1) || substr(hex(randomblob(2)), 2) || '-' ||
      hex(randomblob(6))) AS id
  `);
  if (!profile) throw new Error("Could not generate a local profile ID.");

  await database.runAsync("INSERT INTO users (id) VALUES (?)", profile.id);
  await database.runAsync("INSERT INTO local_session (id, user_id) VALUES (1, ?)", profile.id);

  for (const [sortOrder, [key, name, kind, icon]] of INITIAL_CATEGORIES.entries()) {
    await database.runAsync(
      `INSERT INTO budget_categories (id, user_id, category_key, name, kind, icon_name, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      `${profile.id}:${key}`,
      profile.id,
      key,
      name,
      kind,
      icon,
      sortOrder
    );
  }
  return profile.id;
}

async function assertSameRows(
  database: SQLiteDatabase,
  label: string,
  source: string,
  target: string
) {
  const result = await database.getFirstAsync<{ valid: number }>(`
    SELECT
      (SELECT count(*) FROM (${source})) = (SELECT count(*) FROM (${target}))
      AND NOT EXISTS (SELECT * FROM (${source}) EXCEPT SELECT * FROM (${target}))
      AND NOT EXISTS (SELECT * FROM (${target}) EXCEPT SELECT * FROM (${source})) AS valid
  `);
  if (result?.valid !== 1) throw new Error(`Migration did not preserve ${label}.`);
}

export async function migrateProfileOwnership(database: SQLiteDatabase): Promise<void> {
  const tables = await database.getAllAsync<{ name: string }>(
    "SELECT name FROM sqlite_master WHERE type = 'table'"
  );
  const existing = new Set(tables.map(({ name }) => name));
  const hasPockets = existing.has("category_pockets");
  const hasMemberships = existing.has("pocket_categories");
  const hasSubcategories = existing.has("expense_subcategories");
  if (hasMemberships && !hasPockets) throw new Error("Legacy pocket table is missing.");

  if (hasPockets) await database.execAsync("ALTER TABLE category_pockets RENAME TO legacy_pockets");
  if (hasMemberships) {
    await database.execAsync("ALTER TABLE pocket_categories RENAME TO legacy_pocket_categories");
  }
  if (hasSubcategories) {
    await database.execAsync("ALTER TABLE expense_subcategories RENAME TO legacy_subcategories");
  }

  await database.execAsync(SCHEMA);
  const userId = await createMigrationGuest(database);

  const memberships = hasPockets
    ? hasMemberships
      ? `SELECT pocket_id, category_id FROM legacy_pocket_categories
         UNION ALL
         SELECT id, category_id FROM legacy_pockets AS p
         WHERE NOT EXISTS (SELECT 1 FROM legacy_pocket_categories WHERE pocket_id = p.id)`
      : "SELECT id AS pocket_id, category_id FROM legacy_pockets"
    : null;

  const categorySources = [
    memberships && `SELECT category_id FROM (${memberships})`,
    hasSubcategories && "SELECT category_id FROM legacy_subcategories",
  ].filter(Boolean);

  if (categorySources.length) {
    const categories = await database.getAllAsync<{ category_id: string }>(
      categorySources.join(" UNION ")
    );
    for (const { category_id: key } of categories) {
      await database.runAsync(
        `INSERT INTO budget_categories (id, user_id, category_key, name, kind, sort_order)
         VALUES (?, ?, ?, ?, 'spending', 3)
         ON CONFLICT (user_id, category_key) DO NOTHING`,
        `${userId}:${key}`,
        userId,
        key,
        key
      );
    }
  }

  if (hasPockets && memberships) {
    const columns = new Set(
      (await database.getAllAsync<{ name: string }>("PRAGMA table_info(legacy_pockets)")).map(
        ({ name }) => name
      )
    );
    const optional = (name: string) => (columns.has(name) ? name : "NULL");
    const source = `SELECT id, name, ${optional("pocket_type")}, ${optional("funding_source")},
        ${optional("balance")}, ${optional("icon_name")}, ${optional("icon_color")} FROM legacy_pockets`;
    await database.runAsync(
      `INSERT INTO pockets (user_id, id, name, kind, funding_source, opening_balance_rp, icon_name, icon_color)
       SELECT ?, legacy.* FROM (${source}) AS legacy`,
      userId
    );
    await database.runAsync(
      `INSERT INTO pocket_categories (user_id, pocket_id, category_id)
       SELECT ?, membership.pocket_id, category.id
       FROM (${memberships}) AS membership
       JOIN budget_categories AS category ON category.user_id = ? AND category.category_key = membership.category_id`,
      userId,
      userId
    );

    await assertSameRows(
      database,
      "pockets and balances",
      source,
      "SELECT id, name, kind, funding_source, opening_balance_rp, icon_name, icon_color FROM pockets"
    );
    await assertSameRows(
      database,
      "pocket memberships",
      memberships,
      `SELECT membership.pocket_id, category.category_key
       FROM pocket_categories AS membership
       JOIN budget_categories AS category
         ON category.user_id = membership.user_id AND category.id = membership.category_id`
    );
  }

  if (hasSubcategories) {
    await database.runAsync(
      `INSERT INTO expense_subcategories (id, user_id, category_id, name, name_key)
       SELECT legacy.id, ?, category.id, legacy.name, legacy.name_key
       FROM legacy_subcategories AS legacy
       JOIN budget_categories AS category ON category.user_id = ? AND category.category_key = legacy.category_id`,
      userId,
      userId
    );
    await assertSameRows(
      database,
      "expense subcategories",
      "SELECT id, category_id, name, name_key FROM legacy_subcategories",
      `SELECT subcategory.id, category.category_key, subcategory.name, subcategory.name_key
       FROM expense_subcategories AS subcategory
       JOIN budget_categories AS category
         ON category.user_id = subcategory.user_id AND category.id = subcategory.category_id`
    );
  }

  if (hasMemberships) await database.execAsync("DROP TABLE legacy_pocket_categories");
  if (hasPockets) await database.execAsync("DROP TABLE legacy_pockets");
  if (hasSubcategories) await database.execAsync("DROP TABLE legacy_subcategories");
}
