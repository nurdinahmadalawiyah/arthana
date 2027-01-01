import assert from "node:assert/strict";
import { DatabaseSync, type SQLInputValue } from "node:sqlite";
import { BUDGET_CATEGORY_KEYS } from "@/core/utils/budget-category-catalog";

// Each Expo connection gets a separate handle to the same process-local SQLite database.
const databaseUri = "file:arthana-auth-test?mode=memory&cache=shared";
export const inspector = new DatabaseSync(databaseUri);

export const sqlite = {
  async openDatabaseAsync(name: string, options?: { useNewConnection?: boolean }) {
    assert.equal(name, "arthana.db");
    const connection = options?.useNewConnection ? new DatabaseSync(databaseUri) : inspector;
    return {
      async execAsync(sql: string) {
        connection.exec(sql);
      },
      async runAsync(sql: string, ...args: SQLInputValue[]) {
        const result = connection.prepare(sql).run(...args);
        return { changes: Number(result.changes), lastInsertRowId: Number(result.lastInsertRowid) };
      },
      async getFirstAsync(sql: string, ...args: SQLInputValue[]) {
        return connection.prepare(sql).get(...args) ?? null;
      },
      async getAllAsync(sql: string, ...args: SQLInputValue[]) {
        return connection.prepare(sql).all(...args);
      },
      async closeAsync() {
        connection.close();
      },
    };
  },
};

const ownedTables = [
  "users",
  "budget_categories",
  "budget_periods",
  "budget_limits",
  "pockets",
  "pocket_categories",
  "expense_subcategories",
  "transactions",
  "transaction_adjustments",
  "goals",
  "goal_contributions",
  "goal_fund_movements",
] as const;

export function countOwnedRows() {
  return Object.fromEntries(
    ownedTables.map((table) => [
      table,
      inspector.prepare(`SELECT count(*) AS total FROM ${table}`).get()?.total,
    ])
  );
}

export function seedFinance(profileId: string) {
  const categoryKey = BUDGET_CATEGORY_KEYS[0];
  const categoryId = `${profileId}:${categoryKey}`;
  const pocketId = inspector
    .prepare("INSERT INTO pockets(user_id,name,balance_rp) VALUES (?, 'Cash', 500000)")
    .run(profileId).lastInsertRowid;
  inspector
    .prepare(
      `INSERT INTO budget_periods(id,user_id,method_id,month_start,planned_income_rp)
     VALUES ('period', ?, 'method', '2026-01-01', 1000000)`
    )
    .run(profileId);
  inspector
    .prepare(
      `INSERT INTO budget_limits(user_id,budget_period_id,category_id,limit_rp)
     SELECT user_id, 'period', id, 100000 FROM budget_categories WHERE user_id=?`
    )
    .run(profileId);
  inspector
    .prepare("INSERT INTO pocket_categories(user_id,pocket_id,category_id) VALUES (?,?,?)")
    .run(profileId, pocketId, categoryId);
  inspector
    .prepare(
      `INSERT INTO expense_subcategories(user_id,category_id,name,name_key)
     VALUES (?, ?, 'Groceries', 'groceries')`
    )
    .run(profileId, categoryId);
  inspector
    .prepare(
      `INSERT INTO transactions(user_id,id,position,type,title,amount_rp,pocket_id,pocket_label,
      category_key,occurred_on,time_label,icon_name,is_impulsive)
     VALUES (?, 'transaction', 0, 'expense', 'Groceries', 1000, ?, 'Cash', ?, '2026-01-01', '12:00', 'cash', 0)`
    )
    .run(profileId, pocketId, categoryKey);
  inspector
    .prepare("INSERT INTO transaction_adjustments VALUES (?, 'transaction', ?, -1000, 0, 0)")
    .run(profileId, pocketId);
  inspector
    .prepare(
      `INSERT INTO goals (user_id,id,position,name,icon_name,target_rp,deadline)
       VALUES (?, 'goal', 0, 'Emergency fund', 'cash', 100000, NULL)`
    )
    .run(profileId);
  inspector
    .prepare(
      `INSERT INTO goal_contributions VALUES (?, 'goal', 'contribution', 0, 1000,
      '2026-01-01', ?, 'Cash', NULL, NULL)`
    )
    .run(profileId, pocketId);
  inspector
    .prepare(
      "INSERT INTO goal_fund_movements VALUES (?, 'goal', 'movement', 0, 1000, '2026-01-01', ?, NULL)"
    )
    .run(profileId, pocketId);
}
