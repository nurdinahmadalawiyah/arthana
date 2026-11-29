import type { BudgetingPersonaId } from "@/features/quiz/domain/quizConfig";

export interface IncomePresetOption {
  id: string;
  amount: number;
  labelKey: string;
}

export const INCOME_PRESETS: readonly IncomePresetOption[] = [
  { id: "4m", amount: 4_000_000, labelKey: "budget.income.presets.4m" },
  { id: "6m", amount: 6_000_000, labelKey: "budget.income.presets.6m" },
  { id: "8m", amount: 8_000_000, labelKey: "budget.income.presets.8m" },
  { id: "12m", amount: 12_000_000, labelKey: "budget.income.presets.12m" },
];

export const DEFAULT_INCOME_AMOUNT = 8_000_000;

export function formatRupiahInput(amount: number): string {
  if (!Number.isFinite(amount) || amount <= 0) {
    return "";
  }
  return Math.floor(amount)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

export function parseCurrencyDigits(raw: string): number {
  const digits = raw.replace(/\D/g, "").slice(0, 12);
  if (!digits) {
    return 0;
  }
  return Number.parseInt(digits, 10);
}

export function getIncomePersonaNoteKey(personaId: BudgetingPersonaId): string {
  return `budget.income.persona_notes.${personaId}`;
}
