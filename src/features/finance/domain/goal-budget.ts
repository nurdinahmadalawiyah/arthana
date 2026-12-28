import { currentBudgetMonth } from "@/core/utils/date";
import { getMonthlyGoalContributions, type GoalContribution } from "@/features/goals/domain/goal";
import type { BudgetingPersonaId } from "@/shared/types/budgeting-persona";
import type { FinanceWorkspace } from "./entities/finance-state";

export interface GoalBudgetWarning {
  month: string;
  method: BudgetingPersonaId;
  budget: number;
  remaining: number;
  amount: number;
  totalAfter: number;
  excess: number;
}

export function getGoalBudgetWarning(
  state: Pick<FinanceWorkspace, "budgetPeriods" | "goals">,
  draft: Pick<GoalContribution, "amount" | "date">,
  confirmed?: GoalBudgetWarning,
  previous?: GoalContribution
): GoalBudgetWarning | undefined {
  const month = currentBudgetMonth();
  const period = state.budgetPeriods[month];
  if (draft.date.slice(0, 7) !== month || !period) return;
  const budget = period.allocations["saving-investing"];
  if (budget === undefined) return;

  // An edit replaces its previous contribution. Only an increase in this month's total needs consent.
  const replaced = previous?.date.slice(0, 7) === month ? previous.amount : 0;
  if (draft.amount <= replaced) return;
  const contributed = getMonthlyGoalContributions(state.goals, month) - replaced;
  const remaining = Math.max(0, budget - contributed);
  if (draft.amount <= remaining) return;

  const totalAfter = contributed + draft.amount;
  // Recheck against the serialized workspace in case another save changed the budget or total.
  if (
    confirmed?.month === month &&
    confirmed.method === period.method &&
    confirmed.budget === budget &&
    confirmed.amount === draft.amount &&
    confirmed.totalAfter === totalAfter
  )
    return;
  return {
    month,
    method: period.method,
    budget,
    remaining,
    amount: draft.amount,
    totalAfter,
    excess: totalAfter - budget,
  };
}
