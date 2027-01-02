import { DatabaseException } from "@/core/errors";
import { isBudgetingPersonaId } from "@/shared/types/budgeting-persona";
import type { BudgetPeriods } from "../../domain/entities/budget-period";

export interface BudgetPeriodRow {
  month: string;
  method: string;
  income: number;
  useTemplateForNextPeriod: 0 | 1 | null;
  key: string | null;
  amount: number | null;
}

export interface BudgetPeriodModel {
  month: string;
  method: string;
  income: number;
  allocations: Record<string, number>;
}

export function toBudgetPeriods(rows: BudgetPeriodRow[]): BudgetPeriods {
  const periods: BudgetPeriods = {};
  for (const row of rows) {
    if (
      !isBudgetingPersonaId(row.method) ||
      !/^\d{4}-(0[1-9]|1[0-2])$/.test(row.month) ||
      !Number.isSafeInteger(row.income) ||
      row.income <= 0 ||
      (row.useTemplateForNextPeriod !== null &&
        row.useTemplateForNextPeriod !== 0 &&
        row.useTemplateForNextPeriod !== 1) ||
      (row.key === null
        ? row.amount !== null
        : !row.key.trim() ||
          row.amount === null ||
          !Number.isSafeInteger(row.amount) ||
          row.amount < 0)
    )
      throw new DatabaseException("invalid-stored-budget-period");
    const period = (periods[row.month] ??= {
      month: row.month,
      method: row.method,
      income: row.income,
      allocations: {},
      ...(row.useTemplateForNextPeriod === 1 && { useTemplateForNextPeriod: true as const }),
    });
    if (row.key !== null && row.amount !== null)
      Object.defineProperty(period.allocations, row.key, {
        value: row.amount,
        enumerable: true,
        writable: true,
        configurable: true,
      });
  }
  return periods;
}
