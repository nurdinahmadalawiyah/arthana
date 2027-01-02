import type { BudgetingPersonaId } from "@/shared/types/budgeting-persona";
import type { ProfileDatabase } from "./database";

export async function updateBudgetPeriodMethod(
  { database, userId }: ProfileDatabase,
  month: string,
  method: BudgetingPersonaId
): Promise<boolean> {
  // A legacy period can schedule the template when the user reconfirms the same method.
  const result = await database.runAsync(
    `UPDATE budget_periods SET method_id=?, use_template_for_next_period=1,
       updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now')
     WHERE user_id=? AND month_start=? AND (method_id<>? OR use_template_for_next_period IS NULL)`,
    method,
    userId,
    month + "-01",
    method
  );
  return result.changes === 1;
}
