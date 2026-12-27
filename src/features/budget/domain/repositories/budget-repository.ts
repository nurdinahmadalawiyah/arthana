import type { BudgetSetup } from "../entities/budget-setup";

export interface BudgetRepository {
  saveSetup(setup: BudgetSetup): Promise<string>;
  loadBudgetAllocations(month?: string): Promise<Record<string, number>>;
}
