import type { BudgetRepository } from "@/features/budget/domain/repositories/budget-repository";
import type { PocketRepository } from "@/features/pockets/domain/repositories/pocket-repository";
import type { FinanceRepository } from "../repositories/finance-repository";

export function createFinanceUseCases(
  finances: FinanceRepository,
  pockets: PocketRepository,
  budgets: BudgetRepository
) {
  return {
    async openWorkspace(userId: string) {
      const [finance, pocketList, categoryAllocations] = await Promise.all([
        finances.openFinanceState(userId),
        pockets.listAllCategoryPockets(),
        budgets.loadBudgetAllocations(),
      ]);
      return {
        state: {
          ...finance.state,
          pockets: Object.fromEntries(pocketList.map((pocket) => [pocket.id, pocket])),
          categoryAllocations,
        },
        save: finance.save,
      };
    },
  };
}
