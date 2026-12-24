import type { BudgetingPersonaId } from "@/features/quiz/domain/quizConfig";

export interface BudgetSetup {
  method: BudgetingPersonaId;
  income: number;
  limits: readonly { key: string; amount: number }[];
  cash: number;
}
