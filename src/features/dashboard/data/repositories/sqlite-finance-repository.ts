import type { SQLiteDatabase } from "expo-sqlite";
import { getProfileDatabase } from "@/core/storage/database";
import { emptyFinanceState, type FinanceState } from "../../domain/entities/finance-state";
import type {
  FinanceRepository,
  FinanceSession,
} from "../../domain/repositories/finance-repository";

export async function openFinanceState(userId: string): Promise<FinanceSession> {
  const context = await getProfileDatabase();
  if (context.userId !== userId) throw new Error("Profile changed during hydration.");
  const row = await context.database.getFirstAsync<{ payload: string }>(
    "SELECT payload FROM profile_finance WHERE user_id=?",
    userId
  );
  const state = row ? (JSON.parse(row.payload) as FinanceState) : emptyFinanceState();
  if (!Array.isArray(state.transactions) || !Array.isArray(state.goals) || !state.edits) {
    throw new Error("Invalid finance state.");
  }
  return {
    state,
    save: (value: FinanceState, allocations?: Partial<Record<string, number>>) =>
      saveFinanceState(context.database, userId, value, allocations),
  };
}

function saveFinanceState(
  database: SQLiteDatabase,
  userId: string,
  state: FinanceState,
  allocations?: Partial<Record<string, number>>
) {
  database.withTransactionSync(() => {
    const result = database.runSync(
      `INSERT INTO profile_finance(user_id,payload)
       SELECT ?,? WHERE EXISTS(SELECT 1 FROM local_session WHERE id=1 AND user_id=?)
       ON CONFLICT(user_id) DO UPDATE SET payload=excluded.payload,updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now')`,
      userId,
      JSON.stringify(state),
      userId
    );
    if (result.changes !== 1) throw new Error("Profile changed before saving.");
    if (allocations) {
      for (const [key, value] of Object.entries(allocations)) {
        if (value === undefined || !Number.isSafeInteger(value) || value < 0)
          throw new Error("Invalid allocation.");
        database.runSync(
          `UPDATE budget_limits SET limit_rp=? WHERE user_id=? AND budget_period_id=(
             SELECT id FROM budget_periods WHERE user_id=? ORDER BY month_start DESC LIMIT 1
           ) AND category_id=(SELECT id FROM budget_categories WHERE user_id=? AND category_key=?)`,
          value,
          userId,
          userId,
          userId,
          key
        );
      }
    }
  });
}

export const financeRepository = { openFinanceState } satisfies FinanceRepository;
