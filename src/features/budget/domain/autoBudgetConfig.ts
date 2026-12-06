import type { BudgetingPersonaId } from "@/features/quiz/domain/quizConfig";
import type { ConfirmItemTone } from "@/features/quiz/domain/quizRevealConfig";

export interface BudgetBucketTemplate {
  key: "bucket1" | "bucket2" | "bucket3";
  percent: number;
  tone: ConfirmItemTone;
  isPrimaryHighlight?: boolean;
}

export const PERSONA_BUDGET_BUCKETS: Record<
  BudgetingPersonaId,
  readonly [BudgetBucketTemplate, BudgetBucketTemplate, BudgetBucketTemplate]
> = {
  rule_50_30_20: [
    { key: "bucket1", percent: 50, tone: "accent", isPrimaryHighlight: true },
    { key: "bucket2", percent: 30, tone: "neutral" },
    { key: "bucket3", percent: 20, tone: "warning" },
  ],
  kakeibo: [
    { key: "bucket1", percent: 50, tone: "accent", isPrimaryHighlight: true },
    { key: "bucket2", percent: 25, tone: "neutral" },
    { key: "bucket3", percent: 25, tone: "warning" },
  ],
  zero_based: [
    { key: "bucket1", percent: 55, tone: "accent", isPrimaryHighlight: true },
    { key: "bucket2", percent: 25, tone: "neutral" },
    { key: "bucket3", percent: 20, tone: "warning" },
  ],
  sinking_fund: [
    { key: "bucket1", percent: 55, tone: "neutral" },
    { key: "bucket2", percent: 30, tone: "accent", isPrimaryHighlight: true },
    { key: "bucket3", percent: 15, tone: "warning" },
  ],
  fire_mode: [
    { key: "bucket1", percent: 70, tone: "accent", isPrimaryHighlight: true },
    { key: "bucket2", percent: 20, tone: "neutral" },
    { key: "bucket3", percent: 10, tone: "warning" },
  ],
};

export const EDITABLE_BUCKET_PERSONAS: ReadonlySet<BudgetingPersonaId> = new Set([
  "kakeibo",
  "zero_based",
  "sinking_fund",
]);

export const BUCKET_STEP_PERCENT = 5;

export interface FundingSourcePreset {
  id: string;
  label: string;
}

export const FUNDING_SOURCE_PRESETS: readonly FundingSourcePreset[] = [
  { id: "bri", label: "Bank BRI" },
  { id: "bca", label: "BCA" },
  { id: "gopay", label: "GoPay" },
  { id: "cash", label: "Cash" },
  { id: "bibit", label: "Bibit" },
];

export function isBudgetEditablePersona(personaId: BudgetingPersonaId): boolean {
  return EDITABLE_BUCKET_PERSONAS.has(personaId);
}

export function resolveIncomeAmountParam(
  value: string | string[] | undefined,
  fallback: number
): number {
  const raw = Array.isArray(value) ? value[0] : value;
  if (!raw) {
    return fallback;
  }
  const parsed = Number.parseInt(raw, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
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
