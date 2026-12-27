import type { BudgetingPersonaId } from "@/shared/types/budgeting-persona";

export type QuizAnswers = Readonly<Partial<Record<string, BudgetingPersonaId>>>;
