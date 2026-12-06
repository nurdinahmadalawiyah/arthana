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
