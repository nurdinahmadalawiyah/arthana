import type { BudgetingPersonaId } from "@/shared/types/budgeting-persona";

export interface QuizQuestionEntity {
  readonly id: string;
  readonly optionOrder: readonly BudgetingPersonaId[];
}
