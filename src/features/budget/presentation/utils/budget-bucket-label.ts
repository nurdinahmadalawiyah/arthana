import {
  BUDGET_CATEGORY_CATALOG,
  type BudgetCategoryId,
} from "@/core/utils/budget-category-catalog";
import type { BudgetingPersonaId } from "@/shared/types/budgeting-persona";
import { PERSONA_BUDGET_BUCKETS } from "../../domain/autoBudgetConfig";

export function getBudgetBucketLabelKey(method: BudgetingPersonaId, categoryId: BudgetCategoryId) {
  const bucket = PERSONA_BUDGET_BUCKETS[method].find((item) => item.categoryId === categoryId);
  return bucket
    ? `budget.preview.buckets.${method}.${bucket.key}`
    : BUDGET_CATEGORY_CATALOG[categoryId].titleKey;
}
