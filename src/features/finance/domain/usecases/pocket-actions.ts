import { NotFoundException } from "@/core/errors";
import { validatePocketDetails } from "@/features/pockets/domain/pocket-validation";
import { applyGoalFundMovement, getGoalDate, getPocketSavings } from "@/features/goals/domain/goal";
import type { FinanceActions, CommitFinance } from "./finance-action-contracts";

export function createPocketActions(set: CommitFinance): Pick<FinanceActions, "updatePocket"> {
  return {
    updatePocket: (id, values) =>
      set((state) => {
        const { goals, goalSequence, pockets } = state;
        if (!pockets[id]) throw new NotFoundException("pocket-unavailable");
        const validated = validatePocketDetails(values);
        const pocket = { ...pockets[id], ...validated };
        if (values.balance == null) return { pockets: { ...pockets, [id]: pocket } };
        const { linked, reserved } = getPocketSavings(pocket, goals);
        const excess = Math.max(0, reserved - Math.max(0, values.balance));
        const unlinked = reserved - linked;
        const releasedFromGoals = Math.max(0, excess - unlinked);
        const transactionAdjustments = { ...state.transactionAdjustments };
        for (const [transactionId, adjustments] of Object.entries(transactionAdjustments)) {
          if (!adjustments[id]?.balanceWasUnknown) continue;
          // An explicit balance supersedes the unknown balance recorded by earlier transactions.
          transactionAdjustments[transactionId] = {
            ...adjustments,
            [id]: { ...adjustments[id], balanceWasUnknown: false },
          };
        }
        return {
          pockets: {
            ...pockets,
            [id]: { ...pocket, reservedSavings: Math.max(0, unlinked - excess) },
          },
          transactionAdjustments,
          goals: applyGoalFundMovement(goals, {
            id: `balance-${goalSequence}`,
            amount: releasedFromGoals,
            date: getGoalDate(),
            fromPocketId: id,
          }),
          goalSequence: goalSequence + 1,
        };
      }),
  };
}
