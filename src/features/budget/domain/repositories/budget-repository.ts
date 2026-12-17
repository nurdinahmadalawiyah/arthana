import type { BudgetSetup } from "../entities/budget-setup";

export interface BudgetRepository {
  saveSetup(setup: BudgetSetup): Promise<string>;
  loadBudgetAllocations(): Promise<Record<string, number>>;
}
