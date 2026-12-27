import { quizRepositoryImpl } from "@/features/quiz/data/repositories/quiz-repository-impl";
import { calculateQuizResult } from "@/features/quiz/domain/usecases/calculate-quiz-result-usecase";
import { createLoadQuizConfigUseCase } from "@/features/quiz/domain/usecases/load-quiz-config-usecase";

export const quizUseCases = {
  loadConfig: createLoadQuizConfigUseCase(quizRepositoryImpl),
  calculateResult: calculateQuizResult,
};
