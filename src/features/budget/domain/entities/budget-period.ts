import type { BudgetingPersonaId } from "@/shared/types/budgeting-persona";

export interface BudgetPeriod {
  month: string;
  method: BudgetingPersonaId;
  income: number;
  allocations: Record<string, number>;
  useTemplateForNextPeriod?: true;
}

export type BudgetPeriods = Record<string, BudgetPeriod>;
