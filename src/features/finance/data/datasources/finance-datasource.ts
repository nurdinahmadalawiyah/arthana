import type { SQLiteDatabase } from "expo-sqlite";
import { ConflictException, ValidationException } from "@/core/errors";
import { requirePocketId as pocketId } from "@/core/storage/pocket-id";
import type { ProfileDatabase } from "@/core/storage/database";
import type {
  AdjustmentRow,
  ContributionRow,
  GoalRow,
  MovementRow,
  TransactionRow,
  FinanceWorkspaceModel,
  PocketWriteModel,
} from "../models/finance-model";

export async function readFinanceRows({ database, userId }: ProfileDatabase) {
  const [sequences, transactions, adjustments, goals, contributions, movements] = await Promise.all(
    [
      database.getFirstAsync<{ transactionSequence: number; goalSequence: number }>(
        "SELECT transaction_sequence AS transactionSequence,goal_sequence AS goalSequence FROM users WHERE id=?",
        userId
      ),
      database.getAllAsync<TransactionRow>(
        `SELECT id,type,title,note,amount_rp AS amount,'custom-'||pocket_id AS pocketId,
        pocket_label AS pocketLabel,'custom-'||destination_pocket_id AS destinationPocketId,destination_pocket_label AS destinationPocketLabel,
        category_key AS categoryId,subcategory_key AS subcategoryId,occurred_on AS date,time_label AS timeLabel,icon_name AS iconName,is_impulsive AS isImpulsive
        FROM transactions WHERE user_id=? ORDER BY position`,
        userId
      ),
      database.getAllAsync<AdjustmentRow>(
        `SELECT transaction_id AS transactionId,'custom-'||pocket_id AS pocketId,balance_delta_rp AS balance,
        savings_delta_rp AS savings,balance_was_unknown AS balanceWasUnknown FROM transaction_adjustments WHERE user_id=?`,
        userId
      ),
      database.getAllAsync<GoalRow>(
        `SELECT id,name,icon_name AS icon,target_rp AS targetAmount,deadline,archived_on AS archivedOn
         FROM goals WHERE user_id=? ORDER BY position`,
        userId
      ),
      database.getAllAsync<ContributionRow>(
        `SELECT goal_id AS goalId,id,amount_rp AS amount,occurred_on AS date,'custom-'||pocket_id AS pocketId,
        pocket_label AS pocketLabel,time_label AS timeLabel,note FROM goal_contributions WHERE user_id=? ORDER BY goal_id,position`,
        userId
      ),
      database.getAllAsync<MovementRow>(
        `SELECT goal_id AS goalId,id,amount_rp AS amount,occurred_on AS date,'custom-'||from_pocket_id AS fromPocketId,
        'custom-'||to_pocket_id AS toPocketId FROM goal_fund_movements WHERE user_id=? ORDER BY goal_id,position`,
        userId
      ),
    ]
  );
  if (!sequences) throw new ConflictException("active-profile-changed");
  return { sequences, transactions, adjustments, goals, contributions, movements };
}
async function updatePocket(
  database: SQLiteDatabase,
  userId: string,
  current: PocketWriteModel,
  previous?: PocketWriteModel
) {
  const id = pocketId(current.id);
  const imageChanged = current.iconImageBase64 !== previous?.iconImageBase64;
  const result = await database.runAsync(
    `UPDATE pockets SET name=?,kind=?,balance_rp=?,reserved_savings_rp=?,icon_name=?,icon_color=?,
      icon_image_base64=CASE WHEN ? THEN ? ELSE icon_image_base64 END,
      updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now')
      WHERE user_id=? AND id=? AND archived_at IS NULL`,
    current.name,
    current.type ?? null,
    current.balance ?? null,
    current.reservedSavings ?? 0,
    current.iconName ?? null,
    current.iconColor ?? null,
    imageChanged ? 1 : 0,
    imageChanged ? (current.iconImageBase64 ?? null) : null,
    userId,
    id
  );
  if (result.changes !== 1) throw new ConflictException("pocket-unavailable");
  if (
    current.categoryIds !== undefined &&
    JSON.stringify(current.categoryIds) !== JSON.stringify(previous?.categoryIds)
  ) {
    if (!current.categoryIds.length) throw new ValidationException("pocket-category-required");
    await database.runAsync(
      "DELETE FROM pocket_categories WHERE user_id=? AND pocket_id=?",
      userId,
      id
    );
    for (const key of new Set(current.categoryIds)) {
      const inserted = await database.runAsync(
        `INSERT INTO pocket_categories(user_id,pocket_id,category_id)
          SELECT ?,?,id FROM budget_categories WHERE user_id=? AND category_key=? AND archived_at IS NULL`,
        userId,
        id,
        userId,
        key
      );
      if (inserted.changes !== 1) throw new ValidationException("invalid-budget-category");
    }
  }
}

async function saveTransactions(
  database: SQLiteDatabase,
  userId: string,
  state: FinanceWorkspaceModel,
  previous: FinanceWorkspaceModel
) {
  const old = new Map(
    previous.transactions.map((record, position) => [record.id, { record, position }])
  );
  const retainedIds = new Set(state.transactions.map((record) => record.id));
  for (const id of old.keys()) {
    if (!retainedIds.has(id))
      await database.runAsync("DELETE FROM transactions WHERE user_id=? AND id=?", userId, id);
  }
  for (const [position, record] of state.transactions.entries()) {
    if (record.type === "goal") throw new ValidationException("invalid-ledger-transaction");
    const prior = old.get(record.id);
    if (record !== prior?.record || position !== prior.position)
      await database.runAsync(
        `INSERT INTO transactions(user_id,id,position,type,title,note,amount_rp,pocket_id,pocket_label,destination_pocket_id,destination_pocket_label,
      category_key,subcategory_key,occurred_on,time_label,icon_name,is_impulsive) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
      ON CONFLICT(user_id,id) DO UPDATE SET position=excluded.position,type=excluded.type,title=excluded.title,note=excluded.note,
        amount_rp=excluded.amount_rp,pocket_id=excluded.pocket_id,pocket_label=excluded.pocket_label,
        destination_pocket_id=excluded.destination_pocket_id,destination_pocket_label=excluded.destination_pocket_label,
        category_key=excluded.category_key,subcategory_key=excluded.subcategory_key,occurred_on=excluded.occurred_on,
        time_label=excluded.time_label,icon_name=excluded.icon_name,is_impulsive=excluded.is_impulsive`,
        userId,
        record.id,
        position,
        record.type,
        record.title,
        record.note ?? null,
        record.amount,
        pocketId(record.pocketId),
        record.pocketLabel,
        record.type === "transfer" ? pocketId(record.destinationPocketId) : null,
        record.type === "transfer" ? record.destinationPocketLabel : null,
        record.categoryId,
        record.type === "expense" || record.type === "income"
          ? (record.subcategoryId ?? null)
          : null,
        record.date,
        record.timeLabel,
        record.iconName,
        record.isImpulsive ? 1 : 0
      );
    if (
      prior &&
      state.transactionAdjustments[record.id] === previous.transactionAdjustments[record.id]
    )
      continue;
    await database.runAsync(
      "DELETE FROM transaction_adjustments WHERE user_id=? AND transaction_id=?",
      userId,
      record.id
    );
    for (const [id, adjustment] of Object.entries(state.transactionAdjustments[record.id] ?? {})) {
      await database.runAsync(
        "INSERT INTO transaction_adjustments VALUES (?,?,?,?,?,?)",
        userId,
        record.id,
        pocketId(id),
        adjustment.balance,
        adjustment.savings,
        adjustment.balanceWasUnknown ? 1 : 0
      );
    }
  }
}

async function saveGoals(
  database: SQLiteDatabase,
  userId: string,
  state: FinanceWorkspaceModel,
  previous: FinanceWorkspaceModel
) {
  const old = new Map(previous.goals.map((goal, position) => [goal.id, { goal, position }]));
  const retainedIds = new Set(state.goals.map((goal) => goal.id));
  if (previous.goals.some(({ id }) => !retainedIds.has(id)))
    throw new ConflictException("goal-archive-required");
  for (const [position, goal] of state.goals.entries()) {
    const prior = old.get(goal.id);
    if (goal !== prior?.goal || position !== prior.position)
      await database.runAsync(
        `INSERT INTO goals (user_id,id,position,name,icon_name,target_rp,deadline,archived_on)
         VALUES (?,?,?,?,?,?,?,?)
      ON CONFLICT(user_id,id) DO UPDATE SET position=excluded.position,name=excluded.name,icon_name=excluded.icon_name,
        target_rp=excluded.target_rp,deadline=excluded.deadline,archived_on=excluded.archived_on`,
        userId,
        goal.id,
        position,
        goal.name,
        goal.icon,
        goal.targetAmount,
        goal.deadline,
        goal.archivedOn ?? null
      );
    if (goal.contributions !== prior?.goal.contributions) {
      await database.runAsync(
        "DELETE FROM goal_contributions WHERE user_id=? AND goal_id=?",
        userId,
        goal.id
      );
      for (const [index, entry] of goal.contributions.entries()) {
        await database.runAsync(
          "INSERT INTO goal_contributions VALUES (?,?,?,?,?,?,?,?,?,?)",
          userId,
          goal.id,
          entry.id,
          index,
          entry.amount,
          entry.date,
          entry.pocket ? pocketId(entry.pocket.id) : null,
          entry.pocket?.name ?? null,
          entry.timeLabel ?? null,
          entry.note ?? null
        );
      }
    }
    if (goal.movements !== prior?.goal.movements) {
      await database.runAsync(
        "DELETE FROM goal_fund_movements WHERE user_id=? AND goal_id=?",
        userId,
        goal.id
      );
      for (const [index, movement] of (goal.movements ?? []).entries()) {
        await database.runAsync(
          "INSERT INTO goal_fund_movements VALUES (?,?,?,?,?,?,?,?)",
          userId,
          goal.id,
          movement.id,
          index,
          movement.amount,
          movement.date,
          pocketId(movement.fromPocketId),
          movement.toPocketId ? pocketId(movement.toPocketId) : null
        );
      }
    }
  }
}

export async function writeFinanceRows(
  { database, userId }: ProfileDatabase,
  state: FinanceWorkspaceModel,
  previous: FinanceWorkspaceModel
) {
  const result = await database.runAsync(
    "UPDATE users SET transaction_sequence=?,goal_sequence=? WHERE id=?",
    state.transactionSequence,
    state.goalSequence,
    userId
  );
  if (result.changes !== 1) throw new ConflictException("active-profile-changed");
  for (const [id, pocket] of Object.entries(state.pockets)) {
    if (pocket !== previous.pockets[id])
      await updatePocket(database, userId, pocket, previous.pockets[id]);
  }
  if (
    state.transactions !== previous.transactions ||
    state.transactionAdjustments !== previous.transactionAdjustments
  )
    await saveTransactions(database, userId, state, previous);
  if (state.goals !== previous.goals) await saveGoals(database, userId, state, previous);
}
