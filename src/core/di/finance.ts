import { budgetRepositoryImpl } from "@/features/budget/data/repositories/budget-repository-impl";
import { createBudgetUseCases } from "@/features/budget/domain/usecases/budget-setup";
import { pocketRepositoryImpl } from "@/features/pockets/data/repositories/pocket-repository-impl";
import { financeRepositoryImpl } from "@/features/finance/data/repositories/finance-repository-impl";
import { createPocketUseCases } from "@/features/pockets/domain/usecases/pocket-usecases";
import { createFinanceUseCases } from "@/features/finance/domain/usecases/finance-usecases";
import { expenseSubcategoryRepositoryImpl } from "@/features/transactions/data/repositories/expense-subcategory-repository-impl";
import { createExpenseSubcategoryUseCases } from "@/features/transactions/domain/usecases/expense-subcategory-usecases";

export const budgetUseCases = createBudgetUseCases(budgetRepositoryImpl);
export const pocketUseCases = createPocketUseCases(pocketRepositoryImpl);
export const financeUseCases = createFinanceUseCases(
  financeRepositoryImpl,
  pocketRepositoryImpl,
  budgetRepositoryImpl
);
export const expenseSubcategoryUseCases = createExpenseSubcategoryUseCases(
  expenseSubcategoryRepositoryImpl
);
