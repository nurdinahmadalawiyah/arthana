import type { QuizConfigEntity } from "@/features/quiz/domain/entities/quiz-config-entity";
import type { BudgetingPersonaId } from "@/shared/types/budgeting-persona";

export const methods = [
  "rule_50_30_20",
  "kakeibo",
  "zero_based",
  "sinking_fund",
  "fire_mode",
] as const satisfies readonly BudgetingPersonaId[];

export const quizConfig: QuizConfigEntity = {
  version: 7,
  questions: ["q1", "q2", "q3", "q4", "q5"].map((id) => ({ id, optionOrder: methods })),
  tieBreakOrder: ["q3", "q4", "q5", "q1", "q2"],
};
