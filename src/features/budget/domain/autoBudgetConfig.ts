import type { BudgetCategoryId } from "@/core/utils/budget-category-catalog";
import type { BudgetingPersonaId } from "@/shared/types/budgeting-persona";

export interface BudgetBucketTemplate {
  key: "bucket1" | "bucket2" | "bucket3";
  percent: number;
  categoryId: BudgetCategoryId;
}

export const PERSONA_BUDGET_BUCKETS: Record<
  BudgetingPersonaId,
  readonly [BudgetBucketTemplate, BudgetBucketTemplate, BudgetBucketTemplate]
> = {
  rule_50_30_20: [
    { key: "bucket1", percent: 50, categoryId: "essential-needs" },
    { key: "bucket2", percent: 30, categoryId: "lifestyle-wants" },
    { key: "bucket3", percent: 20, categoryId: "saving-investing" },
  ],
  kakeibo: [
    { key: "bucket1", percent: 50, categoryId: "essential-needs" },
    { key: "bucket2", percent: 25, categoryId: "lifestyle-wants" },
    { key: "bucket3", percent: 25, categoryId: "saving-investing" },
  ],
  zero_based: [
    { key: "bucket1", percent: 55, categoryId: "essential-needs" },
    { key: "bucket2", percent: 25, categoryId: "lifestyle-wants" },
    { key: "bucket3", percent: 20, categoryId: "saving-investing" },
  ],
  sinking_fund: [
    { key: "bucket1", percent: 55, categoryId: "essential-needs" },
    { key: "bucket2", percent: 30, categoryId: "saving-investing" },
    { key: "bucket3", percent: 15, categoryId: "lifestyle-wants" },
  ],
  fire_mode: [
    { key: "bucket1", percent: 70, categoryId: "saving-investing" },
    { key: "bucket2", percent: 20, categoryId: "essential-needs" },
    { key: "bucket3", percent: 10, categoryId: "lifestyle-wants" },
  ],
};

export const EDITABLE_BUCKET_PERSONAS: ReadonlySet<BudgetingPersonaId> = new Set([
  "kakeibo",
  "zero_based",
  "sinking_fund",
]);

export const BUCKET_STEP_PERCENT = 5;

export function getBudgetCategoryIds(method: BudgetingPersonaId): BudgetCategoryId[] {
  return PERSONA_BUDGET_BUCKETS[method].map(({ categoryId }) => categoryId);
}

export function isBudgetEditablePersona(personaId: BudgetingPersonaId): boolean {
  return EDITABLE_BUCKET_PERSONAS.has(personaId);
}

export function calculateBucketAmount(income: number, percent: number): number {
  return Math.round((income * percent) / 100);
}

export function getDefaultBucketAmounts(personaId: BudgetingPersonaId, income: number): number[] {
  const amounts: number[] = [];
  let allocated = 0;
  let cumulativePercent = 0;
  for (const { percent } of PERSONA_BUDGET_BUCKETS[personaId]) {
    cumulativePercent += percent;
    // Rounding each boundary keeps the total exact even for odd rupiah amounts.
    const boundary = calculateBucketAmount(income, cumulativePercent);
    amounts.push(boundary - allocated);
    allocated = boundary;
  }
  return amounts;
}

export function calculateBucketPercent(amount: number, income: number): number {
  if (!Number.isFinite(income) || income <= 0 || amount <= 0) {
    return 0;
  }
  return Math.round((amount / income) * 100);
}
