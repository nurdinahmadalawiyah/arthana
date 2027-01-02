import { BUDGET_CATEGORY_CATALOG } from "@/core/utils/budget-category-catalog";
import { currentBudgetMonth } from "@/core/utils/date";
import { updateBudgetPeriodMethod } from "@/core/storage/budget-period";
import { ConflictException, DatabaseException, NotFoundException } from "@/core/errors";
import { isBudgetingPersonaId } from "@/shared/types/budgeting-persona";
import type { SQLiteDatabase } from "expo-sqlite";
import {
  getDatabase,
  withDatabaseTransaction,
  withProfileTransaction,
  withOwnedProfileTransaction,
} from "@/core/storage/database";
import type { LocalProfileModel } from "../models/local-profile-model";

const PROFILE_QUERY = `
  SELECT u.id, u.display_name, u.active_method_id,
    u.firebase_uid, u.use_google_greeting_name,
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

async function findLocalProfile(database: SQLiteDatabase): Promise<LocalProfileModel | null> {
  return database.getFirstAsync<LocalProfileModel>(PROFILE_QUERY);
}

export async function getLocalProfile(): Promise<LocalProfileModel | null> {
  return findLocalProfile(await getDatabase());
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

async function ensureLocalProfile(database: SQLiteDatabase): Promise<LocalProfileModel> {
  const existing = await findLocalProfile(database);
  if (existing) return existing;

  const id = await generateProfileId(database);
  await database.runAsync("INSERT INTO users (id) VALUES (?)", id);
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

  return readProfile(database, id);
}

export async function saveGuestProfile(displayName: string): Promise<LocalProfileModel> {
  return withDatabaseTransaction(async (database) => {
    const { id } = await ensureLocalProfile(database);
    await database.runAsync(
      `UPDATE users SET display_name=?, use_google_greeting_name=0,
        updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id=?`,
      displayName,
      id
    );
    return readProfile(database, id);
  });
}

export async function updateGreetingName(
  profileId: string,
  nickname: string,
  googleUid: string | null
): Promise<LocalProfileModel> {
  return withOwnedProfileTransaction(profileId, async ({ database, userId }) => {
    const result =
      googleUid === null
        ? await database.runAsync(
            `UPDATE users SET display_name=?, use_google_greeting_name=0,
            updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id=?`,
            nickname,
            userId
          )
        : await database.runAsync(
            `UPDATE users SET use_google_greeting_name=1,
            updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id=? AND firebase_uid=?`,
            userId,
            googleUid
          );
    if (result.changes !== 1) throw new ConflictException("active-profile-changed");
    return readProfile(database, userId);
  });
}

export async function connectGoogle(
  uid: string,
  displayName: string | null
): Promise<LocalProfileModel> {
  return withDatabaseTransaction(async (database) => {
    const profile = await ensureLocalProfile(database);
    if (profile.firebase_uid !== null && profile.firebase_uid !== uid) {
      throw new ConflictException("profile-already-linked");
    }

    await database.runAsync(
      `UPDATE users SET firebase_uid=?,
        firebase_linked_at=COALESCE(firebase_linked_at, strftime('%Y-%m-%dT%H:%M:%fZ','now')),
        display_name=COALESCE(NULLIF(trim(display_name), ''), ?),
        updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id=?`,
      uid,
      displayName,
      profile.id
    );
    return readProfile(database, profile.id);
  });
}

export async function disconnectGoogle(profileId: string): Promise<LocalProfileModel> {
  return withDatabaseTransaction(async (database) => {
    const result = await database.runAsync(
      `UPDATE users SET firebase_uid=NULL, firebase_linked_at=NULL, use_google_greeting_name=0,
        updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id=?`,
      profileId
    );
    if (result.changes !== 1) throw new NotFoundException("profile-not-found");
    return readProfile(database, profileId);
  });
}

export async function deleteLocalProfile(profileId: string): Promise<void> {
  await withDatabaseTransaction(async (database) => {
    // Ledger adjustments, goal contributions and movements, and pocket links cascade.
    for (const statement of [
      "DELETE FROM transactions WHERE user_id=?",
      "DELETE FROM goals WHERE user_id=?",
      "DELETE FROM budget_limits WHERE user_id=?",
      "DELETE FROM budget_periods WHERE user_id=?",
      "DELETE FROM expense_subcategories WHERE user_id=?",
      "DELETE FROM pockets WHERE user_id=?",
      "DELETE FROM budget_categories WHERE user_id=?",
    ]) {
      await database.runAsync(statement, profileId);
    }
    const { changes } = await database.runAsync("DELETE FROM users WHERE id=?", profileId);
    if (changes !== 1) throw new ConflictException("active-profile-changed");

    // A successful reset leaves no profile in this single-profile database.
    await database.execAsync(
      "DELETE FROM sqlite_sequence WHERE name IN ('pockets', 'expense_subcategories')"
    );
  });
}

export async function setActiveMethod(methodId: string) {
  await withProfileTransaction(async (context) => {
    await context.database.runAsync(
      "UPDATE users SET active_method_id=?, updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id=?",
      methodId,
      context.userId
    );
    if (isBudgetingPersonaId(methodId))
      await updateBudgetPeriodMethod(context, currentBudgetMonth(), methodId);
  });
}
