import type { FinanceState, FinanceWorkspace } from "../entities/finance-state";

export interface FinanceSession {
  state: FinanceState;
  save(value: FinanceWorkspace, previous: FinanceWorkspace): void;
}

export interface FinanceRepository {
  openFinanceState(userId: string): Promise<FinanceSession>;
}
