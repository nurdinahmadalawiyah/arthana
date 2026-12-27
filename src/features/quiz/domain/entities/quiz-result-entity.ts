import type { BudgetingPersonaId } from "@/shared/types/budgeting-persona";

export interface QuizResultEntity {
  readonly quizVersion: number;
  readonly recommendedPersonaId: BudgetingPersonaId;
  readonly scores: Readonly<Record<BudgetingPersonaId, number>>;
}
