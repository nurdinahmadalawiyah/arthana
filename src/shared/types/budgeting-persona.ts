export const BUDGETING_METHOD_ORDER = [
  "rule_50_30_20",
  "kakeibo",
  "zero_based",
  "sinking_fund",
  "fire_mode",
] as const;

export type BudgetingPersonaId = (typeof BUDGETING_METHOD_ORDER)[number];

export function isBudgetingPersonaId(value: unknown): value is BudgetingPersonaId {
  return BUDGETING_METHOD_ORDER.some((method) => method === value);
}

export function resolveProfilePersona(methodId: string | null | undefined): BudgetingPersonaId {
  // Use the green visual fallback until the profile has chosen a budgeting method.
  return isBudgetingPersonaId(methodId) ? methodId : "kakeibo";
}
