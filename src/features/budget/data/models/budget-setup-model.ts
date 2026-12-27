export interface BudgetSetupModel {
  profileId: string;
  method: string;
  income: number;
  limits: readonly { key: string; amount: number }[];
  cash: number;
}
