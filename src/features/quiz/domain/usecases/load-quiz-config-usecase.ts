import { validateQuizConfig, type QuizConfigEntity } from "../entities/quiz-config-entity";
import type { QuizRepository } from "../repositories/quiz-repository";

export function createLoadQuizConfigUseCase(repository: QuizRepository) {
  return (): QuizConfigEntity => {
    const config = repository.getConfig();
    validateQuizConfig(config);
    return config;
  };
}
