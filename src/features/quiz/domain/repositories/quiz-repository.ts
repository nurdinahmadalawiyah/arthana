import type { QuizConfigEntity } from "../entities/quiz-config-entity";

export interface QuizRepository {
  getConfig(): QuizConfigEntity;
}
