import type { FinanceWorkspace } from "../entities/finance-state";

export interface FinanceSession {
  state: FinanceWorkspace;
  save(value: FinanceWorkspace, previous: FinanceWorkspace): Promise<void>;
}

export interface FinanceRepository {
  openFinanceState(userId: string): Promise<FinanceSession>;
}
