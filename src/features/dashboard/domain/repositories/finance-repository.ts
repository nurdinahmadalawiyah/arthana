import type { FinanceState } from "../entities/finance-state";

export interface FinanceSession {
  state: FinanceState;
  save(value: FinanceState, allocations?: Partial<Record<string, number>>): void;
}

export interface FinanceRepository {
  openFinanceState(userId: string): Promise<FinanceSession>;
}
