import type { FinanceRepository } from "../repositories/finance-repository";

export function createFinanceUseCases(finances: FinanceRepository) {
  return { openWorkspace: (userId: string) => finances.openFinanceState(userId) };
}
