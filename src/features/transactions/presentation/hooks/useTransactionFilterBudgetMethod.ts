import { isCalendarDate } from "@/core/utils/date";
import type { BudgetPeriods } from "@/features/budget/domain/entities/budget-period";
import { useFinanceStore } from "@/features/finance/presentation";
import { useProfilePersona } from "@/shared/hooks/useProfilePersona";
import type { BudgetingPersonaId } from "@/shared/types/budgeting-persona";
import type { TransactionPeriod } from "../../domain/transactionConfig";

function getFilterBudgetMethod(
  period: TransactionPeriod,
  budgetPeriods: BudgetPeriods,
  activeMethod: BudgetingPersonaId
): BudgetingPersonaId | undefined {
  if (period.kind === "all") return;
  if (period.kind === "month") return budgetPeriods[period.month]?.method ?? activeMethod;
  if (!isCalendarDate(period.from) || !isCalendarDate(period.to) || period.from > period.to) return;

  const fromMonth = period.from.slice(0, 7);
  const toMonth = period.to.slice(0, 7);
  const [fromYear, fromMonthNumber] = fromMonth.split("-").map(Number);
  const [toYear, toMonthNumber] = toMonth.split("-").map(Number);
  const monthCount = (toYear - fromYear) * 12 + toMonthNumber - fromMonthNumber + 1;
  const plans = Object.values(budgetPeriods).filter(
    ({ month }) => fromMonth <= month && month <= toMonth
  );
  const methods = new Set(plans.map(({ method }) => method));
  if (plans.length < monthCount) methods.add(activeMethod);
  if (methods.size === 1) return methods.values().next().value;
}

export function useTransactionFilterBudgetMethod(period: TransactionPeriod) {
  const activeMethod = useProfilePersona();
  return useFinanceStore((state) =>
    getFilterBudgetMethod(period, state.budgetPeriods, activeMethod)
  );
}
