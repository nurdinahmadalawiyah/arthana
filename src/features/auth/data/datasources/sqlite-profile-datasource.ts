import { BUDGET_CATEGORY_CATALOG } from "@/core/utils/budget-category-catalog";
import { ConflictException, DatabaseException, NotFoundException } from "@/core/errors";
import type { SQLiteDatabase } from "expo-sqlite";
import {
  getDatabase,
  withDatabaseTransaction,
  withProfileTransaction,
} from "@/core/storage/database";
import type { LocalProfileModel } from "../models/local-profile-model";

const PROFILE_QUERY = `
  SELECT u.id, u.display_name, u.active_method_id,
    u.firebase_uid,
    CASE WHEN u.active_method_id IS NOT NULL AND EXISTS (
      SELECT 1 FROM budget_periods AS period WHERE period.user_id = u.id
        AND (SELECT count(*) FROM budget_limits AS limit_row
             WHERE limit_row.user_id = u.id AND limit_row.budget_period_id = period.id) >= 3
    ) AND EXISTS (SELECT 1 FROM pockets WHERE user_id = u.id) THEN 1 ELSE 0 END
    AS onboarded
  FROM users AS u`;

async function readProfile(database: SQLiteDatabase, id: string): Promise<LocalProfileModel> {
  const row = await database.getFirstAsync<LocalProfileModel>(
    `${PROFILE_QUERY} WHERE u.id = ?`,
    id
  );
  if (!row) throw new NotFoundException("profile-not-found", "Profile not found.");
  return row;
}

export async function getActiveProfile(): Promise<LocalProfileModel | null> {
  const database = await getDatabase();
  const session = await database.getFirstAsync<{ user_id: string }>(
    "SELECT user_id FROM local_session WHERE id = 1"
  );
  return session ? readProfile(database, session.user_id) : null;
}

async function generateProfileId(database: SQLiteDatabase): Promise<string> {
  const row = await database.getFirstAsync<{ id: string }>(`
    SELECT lower(hex(randomblob(4)) || '-' || hex(randomblob(2)) || '-4' ||
      substr(hex(randomblob(2)), 2) || '-' ||
      substr('89ab', 1 + abs(random() % 4), 1) || substr(hex(randomblob(2)), 2) || '-' ||
      hex(randomblob(6))) AS id
  `);
  if (!row)
    throw new DatabaseException(
      "profile-id-generation-failed",
      "Could not generate a local profile ID."
    );
  return row.id;
}

async function ensureProfile(database: SQLiteDatabase, id: string) {
  await database.runAsync("INSERT INTO users (id) VALUES (?) ON CONFLICT DO NOTHING", id);
  for (const [order, { id: key, name, kind, iconName: icon }] of Object.values(
    BUDGET_CATEGORY_CATALOG
  ).entries()) {
    await database.runAsync(
      `INSERT INTO budget_categories (id,user_id,category_key,name,kind,icon_name,sort_order)
       VALUES (?,?,?,?,?,?,?) ON CONFLICT (user_id,category_key) DO NOTHING`,
      `${id}:${key}`,
      id,
      key,
      name,
      kind,
      icon,
      order
    );
  }
}

async function activate(database: SQLiteDatabase, id: string) {
  await database.runAsync(
    "INSERT INTO local_session (id,user_id) VALUES (1,?) ON CONFLICT (id) DO UPDATE SET user_id=excluded.user_id",
    id
  );
  return readProfile(database, id);
}

async function findGuestProfile(database: SQLiteDatabase): Promise<LocalProfileModel | null> {
  return database.getFirstAsync<LocalProfileModel>(`
    ${PROFILE_QUERY}
    WHERE u.firebase_uid IS NULL
    ORDER BY CASE WHEN u.id=(SELECT user_id FROM local_session WHERE id=1) THEN 0 ELSE 1 END,
      u.created_at, u.id LIMIT 1
  `);
}

export async function getGuestProfile(): Promise<LocalProfileModel | null> {
  return findGuestProfile(await getDatabase());
}

export async function resumeGuest(displayName: string): Promise<LocalProfileModel> {
  return withDatabaseTransaction(async (database) => {
    const row = await findGuestProfile(database);
    const id = row?.id ?? (await generateProfileId(database));
    await ensureProfile(database, id);
    await database.runAsync(
      "UPDATE users SET display_name=?, updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id=?",
      displayName,
      id
    );
    return activate(database, id);
  });
}

export async function clearLocalSession() {
  await withDatabaseTransaction(async (database) => {
    await database.execAsync("DELETE FROM local_session");
  });
}

async function findGoogleProfile(
  database: SQLiteDatabase,
  uid: string
): Promise<LocalProfileModel | null> {
  return database.getFirstAsync<LocalProfileModel>(
    `${PROFILE_QUERY} WHERE u.firebase_uid = ?`,
    uid
  );
}

export async function getGoogleProfile(uid: string): Promise<LocalProfileModel | null> {
  return findGoogleProfile(await getDatabase(), uid);
}

async function saveGoogleSession(
  database: SQLiteDatabase,
  uid: string,
  id: string,
  displayName: string | null
) {
  await database.runAsync(
    `UPDATE users SET firebase_uid=?,
      firebase_linked_at=COALESCE(firebase_linked_at, strftime('%Y-%m-%dT%H:%M:%fZ','now')),
      display_name=?,
      updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id=?`,
    uid,
    displayName,
    id
  );
  return activate(database, id);
}

export async function resumeGoogleProfile(
  uid: string,
  id: string,
  displayName: string | null
): Promise<LocalProfileModel> {
  return withDatabaseTransaction(async (database) => {
    const matched = await findGoogleProfile(database, uid);
    if (!matched) throw new ConflictException("profile-ownership-conflict");
    if (matched.id !== id) throw new ConflictException("account-mapping-conflict");

    return saveGoogleSession(database, uid, id, displayName);
  });
}

export async function linkGoogleProfile(
  uid: string,
  displayName: string | null,
  guestId?: string
): Promise<LocalProfileModel> {
  return withDatabaseTransaction(async (database) => {
    if (await findGoogleProfile(database, uid))
      throw new ConflictException("account-mapping-conflict");

    const id = guestId ?? (await generateProfileId(database));
    if (guestId) {
      const session = await database.getFirstAsync<{ user_id: string }>(
        "SELECT user_id FROM local_session WHERE id=1"
      );
      if (session?.user_id !== guestId) throw new ConflictException("guest-profile-changed");
      const guest = await readProfile(database, guestId);
      if (guest.firebase_uid !== null) throw new ConflictException("profile-already-linked");
    } else {
      if (await database.getFirstAsync("SELECT 1 FROM users WHERE id=?", id))
        throw new ConflictException("profile-ownership-conflict");
      await ensureProfile(database, id);
    }

    return saveGoogleSession(database, uid, id, displayName);
  });
}

export async function setActiveMethod(methodId: string) {
  await withProfileTransaction(async ({ database, userId }) => {
    await database.runAsync(
      "UPDATE users SET active_method_id=?, updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id=?",
      methodId,
      userId
    );
  });
}
