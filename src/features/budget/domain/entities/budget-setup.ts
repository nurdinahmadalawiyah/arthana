import type { BudgetingPersonaId } from "@/shared/types/budgeting-persona";

export interface BudgetSetup {
  profileId: string;
  method: BudgetingPersonaId;
  income: number;
  limits: readonly { key: string; amount: number }[];
  cash: number;
}
