import { getBudgetBucketLabelKey } from "@/features/budget/presentation/utils/budget-bucket-label";
import type { BudgetingPersonaId } from "@/shared/types/budgeting-persona";
import type { ExpenseCategory } from "../../domain/transactionConfig";

export function getExpenseCategoryLabelKey(id: ExpenseCategory, method?: BudgetingPersonaId) {
  return method ? getBudgetBucketLabelKey(method, id) : `transactions.filters.categories.${id}`;
}
