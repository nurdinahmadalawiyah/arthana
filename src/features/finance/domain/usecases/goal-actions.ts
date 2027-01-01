import { NotFoundException, ValidationException } from "@/core/errors";
import { isCalendarDate } from "@/core/utils/date";
import {
  GOAL_ICONS,
  getGoalDate,
  getPocketSavings,
  getSavedAmount,
  type GoalContribution,
  type GoalSettings,
} from "@/features/goals/domain/goal";
import { canTransferFromBalance } from "@/features/transactions/domain/transactionEntry";
import { getGoalBudgetWarning, type GoalBudgetWarning } from "../goal-budget";
import type { FinanceActions, CommitFinance } from "./finance-action-contracts";

export function createGoalActions(
  set: CommitFinance
): Pick<FinanceActions, "createGoal" | "updateGoal" | "archiveGoal" | "recordContribution"> {
  return {
    createGoal: (settings) =>
      set(({ goals, goalSequence }) => ({
        goals: [
          { ...validGoal(settings), id: `goal-${goalSequence}`, contributions: [] },
          ...goals,
        ],
        goalSequence: goalSequence + 1,
      })),
    updateGoal: (id, settings) =>
      set(({ goals }) => {
        const goal = goals.find((item) => item.id === id);
        if (!goal) throw new NotFoundException("goal-unavailable");
        if (goal.archivedOn) throw new ValidationException("goal-archived");
        const validated = validGoal(settings);
        return { goals: goals.map((item) => (item === goal ? { ...goal, ...validated } : item)) };
      }),
    archiveGoal: (id) =>
      set((state) => {
        const goal = state.goals.find((item) => item.id === id);
        if (!goal) throw new NotFoundException("goal-unavailable");
        if (goal.archivedOn) return state;
        const archivedOn = getGoalDate();
        return {
          goals: state.goals.map((item) => (item === goal ? { ...goal, archivedOn } : item)),
        };
      }),
    recordContribution: async (goalId, draft, pocket, confirmedBudget) => {
      let warning: GoalBudgetWarning | undefined;
      const committed = await set((state) => {
        const current = state.pockets[pocket.id];
        if (!current) throw new NotFoundException("pocket-unavailable");
        if (!isCalendarDate(draft.date)) throw new ValidationException("invalid-transaction-date");
        const goal = state.goals.find(({ id }) => id === goalId);
        const { available } = getPocketSavings(current, state.goals);
        if (!goal) throw new NotFoundException("goal-unavailable");
        if (goal.archivedOn) throw new ValidationException("goal-archived");
        if (
          getSavedAmount(goal) >= goal.targetAmount ||
          !canTransferFromBalance(draft.amount, available)
        ) {
          throw new ValidationException("invalid-goal-contribution");
        }

        warning = getGoalBudgetWarning(state, draft, confirmedBudget);
        if (warning) return state;

        const entry: GoalContribution = {
          ...draft,
          id: `contribution-${state.goalSequence}`,
          pocket: { id: current.id, name: current.name },
        };
        return {
          pockets: { ...state.pockets, [pocket.id]: current },
          goalSequence: state.goalSequence + 1,
          goals: state.goals.map((item) =>
            item === goal ? { ...goal, contributions: [entry, ...goal.contributions] } : item
          ),
        };
      });
      return warning ?? committed;
    },
  };
}

function validGoal(settings: GoalSettings): GoalSettings {
  if (
    !settings.name.trim() ||
    !GOAL_ICONS.includes(settings.icon) ||
    !Number.isSafeInteger(settings.targetAmount) ||
    settings.targetAmount <= 0 ||
    (settings.deadline !== null && !isCalendarDate(settings.deadline))
  )
    throw new ValidationException("invalid-goal-settings");
  return { ...settings, name: settings.name.trim() };
}
