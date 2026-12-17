import { budgetRepository } from "@/features/budget/data/repositories/sqlite-budget-repository";
import { createBudgetUseCases } from "@/features/budget/domain/usecases/budget-setup";
import { pocketRepository } from "@/features/dashboard/data/repositories/sqlite-pocket-repository";
import { financeRepository } from "@/features/dashboard/data/repositories/sqlite-finance-repository";
import { createPocketUseCases } from "@/features/dashboard/domain/usecases/pocket-usecases";
import { createFinanceUseCases } from "@/features/dashboard/domain/usecases/finance-usecases";
import { expenseSubcategoryRepository } from "@/features/transactions/data/repositories/sqlite-expense-subcategory-repository";
import { createExpenseSubcategoryUseCases } from "@/features/transactions/domain/usecases/expense-subcategory-usecases";

export const budgetUseCases = createBudgetUseCases(budgetRepository);
export const pocketUseCases = createPocketUseCases(pocketRepository);
export const financeUseCases = createFinanceUseCases(
  financeRepository,
  pocketRepository,
  budgetRepository
);
export const expenseSubcategoryUseCases = createExpenseSubcategoryUseCases(
  expenseSubcategoryRepository
);
