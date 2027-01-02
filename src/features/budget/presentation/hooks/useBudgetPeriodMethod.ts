import { currentBudgetMonth } from "@/core/utils/date";
import { useFinanceStore } from "@/features/finance/presentation";
import { useProfilePersona } from "@/shared/hooks/useProfilePersona";

export function useBudgetPeriodMethod(month = currentBudgetMonth()) {
  const periodMethod = useFinanceStore((state) => state.budgetPeriods[month]?.method);
  const activePersona = useProfilePersona();
  return periodMethod ?? activePersona;
}
