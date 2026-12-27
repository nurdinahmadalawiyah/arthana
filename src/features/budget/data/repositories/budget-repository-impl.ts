import { DatabaseException, withException } from "@/core/errors";
import type { BudgetRepository } from "../../domain/repositories/budget-repository";
import { saveSetup, loadBudgetAllocations } from "../datasources/budget-setup-datasource";
const withDatabase = <T>(operation: () => Promise<T>) =>
  withException(
    operation,
    (cause) => new DatabaseException("budget-database-failed", undefined, cause)
  );

export const budgetRepositoryImpl = {
  saveSetup: (setup) => withDatabase(() => saveSetup(setup)),
  loadBudgetAllocations: (month) => withDatabase(() => loadBudgetAllocations(month)),
} satisfies BudgetRepository;
