import { ConflictException, DatabaseException, withException } from "@/core/errors";
import { getProfileDatabase, withProfileTransaction } from "@/core/storage/database";
import { requireCategoryId } from "@/core/storage/budget-category";
import type { BudgetSetup } from "../../domain/entities/budget-setup";
import type { BudgetRepository } from "../../domain/repositories/budget-repository";

export async function saveSetup({ profileId, method, income, limits, cash }: BudgetSetup) {
  const now = new Date();
  const month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-01`;
  return withProfileTransaction(async (context) => {
    const { database, userId } = context;
    if (userId !== profileId) throw new ConflictException("active-profile-changed");
    // Initial setup must never replace existing monthly plans, even from a stale route.
    const existingPeriod = await database.getFirstAsync<{ id: string }>(
      "SELECT id FROM budget_periods WHERE user_id=? LIMIT 1",
      userId
    );
    if (existingPeriod) throw new ConflictException("budget-already-initialized");

    const periodId = `${userId}:${month}`;
    await database.runAsync(
      "INSERT INTO budget_periods(id,user_id,method_id,month_start,planned_income_rp) VALUES (?,?,?,?,?)",
      periodId,
      userId,
      method,
      month,
      income
    );
    const period = await database.getFirstAsync<{ id: string }>(
      "SELECT id FROM budget_periods WHERE user_id=? AND month_start=?",
      userId,
      month
    );
    if (!period) throw new DatabaseException("budget-period-missing");
    const categoryIds = [];
    for (const { key, amount } of limits) {
      const categoryId = await requireCategoryId(context, key);
      categoryIds.push(categoryId);
      await database.runAsync(
        `INSERT INTO budget_limits(user_id,budget_period_id,category_id,limit_rp) VALUES (?,?,?,?)
         ON CONFLICT(user_id,budget_period_id,category_id) DO UPDATE SET limit_rp=excluded.limit_rp`,
        userId,
        period.id,
        categoryId,
        amount
      );
    }
    const existing = await database.getFirstAsync<{ id: number }>(
      "SELECT id FROM pockets WHERE user_id=? AND kind='cash' AND archived_at IS NULL ORDER BY id LIMIT 1",
      userId
    );
    if (!existing) {
      const result = await database.runAsync(
        "INSERT INTO pockets(user_id,name,kind,opening_balance_rp,balance_rp,icon_name) VALUES (?,'Cash','cash',?,?,'cash')",
        userId,
        cash,
        cash
      );
      for (const categoryId of categoryIds) {
        await database.runAsync(
          "INSERT INTO pocket_categories(user_id,pocket_id,category_id) VALUES (?,?,?)",
          userId,
          result.lastInsertRowId,
          categoryId
        );
      }
    }
    await database.runAsync(
      "UPDATE users SET active_method_id=?,updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id=?",
      method,
      userId
    );
    return userId;
  });
}

export async function loadBudgetAllocations(): Promise<Record<string, number>> {
  const { database, userId } = await getProfileDatabase();
  const rows = await database.getAllAsync<{ key: string; amount: number }>(
    `SELECT category.category_key AS key, limit_row.limit_rp AS amount
     FROM budget_limits limit_row JOIN budget_categories category
     ON category.user_id=limit_row.user_id AND category.id=limit_row.category_id
     WHERE limit_row.user_id=? AND limit_row.budget_period_id=(
       SELECT id FROM budget_periods WHERE user_id=? ORDER BY month_start DESC LIMIT 1
     )`,
    userId,
    userId
  );
  return Object.fromEntries(rows.map((row) => [row.key, row.amount]));
}

const withDatabase = <T>(operation: () => Promise<T>) =>
  withException(
    operation,
    (cause) => new DatabaseException("budget-database-failed", undefined, cause)
  );

export const budgetRepositoryImpl = {
  saveSetup: (setup) => withDatabase(() => saveSetup(setup)),
  loadBudgetAllocations: () => withDatabase(loadBudgetAllocations),
} satisfies BudgetRepository;
