import { ConflictException } from "@/core/errors";
import type { ProfileDatabase } from "@/core/storage/database";
import { requireCategoryId } from "@/core/storage/budget-category";
import type { BudgetPeriodModel, BudgetPeriodRow } from "../models/budget-period-model";

export async function readBudgetPeriodRows({ database, userId }: ProfileDatabase) {
  return database.getAllAsync<BudgetPeriodRow>(
    `SELECT substr(period.month_start,1,7) AS month, period.method_id AS method, period.planned_income_rp AS income,
       period.use_template_for_next_period AS useTemplateForNextPeriod,
       category.category_key AS key, limits.limit_rp AS amount
       FROM budget_periods period
       LEFT JOIN budget_limits limits ON limits.user_id=period.user_id AND limits.budget_period_id=period.id
       LEFT JOIN budget_categories category ON category.user_id=limits.user_id AND category.id=limits.category_id
       WHERE period.user_id=? ORDER BY period.month_start`,
    userId
  );
}

export async function readBudgetProfile({ database, userId }: ProfileDatabase) {
  const profile = await database.getFirstAsync<{ method: string | null }>(
    "SELECT active_method_id AS method FROM users WHERE id=?",
    userId
  );
  if (!profile) throw new ConflictException("active-profile-changed");
  const categories = await database.getAllAsync<{ key: string }>(
    "SELECT category_key AS key FROM budget_categories WHERE user_id=? AND archived_at IS NULL",
    userId
  );
  return { method: profile.method, activeKeys: categories.map(({ key }) => key) };
}

export async function writeBudgetPeriod(
  context: ProfileDatabase,
  plan: BudgetPeriodModel,
  previous?: BudgetPeriodModel
) {
  const { database, userId } = context;
  const month = plan.month + "-01";
  if (previous) {
    const updated = await database.runAsync(
      "UPDATE budget_periods SET planned_income_rp=?,updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE user_id=? AND month_start=? AND method_id=?",
      plan.income,
      userId,
      month,
      previous.method
    );
    if (updated.changes !== 1) throw new ConflictException("budget-period-missing");
  } else {
    await database.runAsync(
      `INSERT INTO budget_periods(id,user_id,method_id,month_start,planned_income_rp,use_template_for_next_period)
       VALUES (?,?,?,?,?,0)`,
      userId + ":" + month,
      userId,
      plan.method,
      month,
      plan.income
    );
  }
  const period = await database.getFirstAsync<{ id: string }>(
    "SELECT id FROM budget_periods WHERE user_id=? AND month_start=?",
    userId,
    month
  );
  if (!period) throw new ConflictException("budget-period-missing");
  for (const [key, amount] of Object.entries(plan.allocations)) {
    if (previous?.allocations[key] === amount) continue;
    const categoryId = await requireCategoryId(context, key);
    await database.runAsync(
      `INSERT INTO budget_limits(user_id,budget_period_id,category_id,limit_rp) VALUES (?,?,?,?)
      ON CONFLICT(user_id,budget_period_id,category_id) DO UPDATE SET limit_rp=excluded.limit_rp`,
      userId,
      period.id,
      categoryId,
      amount
    );
  }
}
