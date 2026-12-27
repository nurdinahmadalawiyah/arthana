import type { QuizRepository } from "../../domain/repositories/quiz-repository";
import { LOCAL_QUIZ_CONFIG } from "../datasources/local-quiz-datasource";

export const quizRepositoryImpl = {
  getConfig: () => LOCAL_QUIZ_CONFIG,
} satisfies QuizRepository;
