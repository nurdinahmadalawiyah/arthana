import type { BudgetingPersonaId } from "@/shared/types/budgeting-persona";

export interface QuizSetupSelection {
  readonly profileId: string;
  readonly methodId: BudgetingPersonaId;
}
