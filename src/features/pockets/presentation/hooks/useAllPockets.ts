import { useEffect, useMemo, useState } from "react";
import { useIsFocused } from "expo-router";
import { logException } from "@/core/logger/logger";
import { currentBudgetMonth } from "@/core/utils/date";
import { refreshFinancialState, useFinanceStore } from "@/features/finance/presentation";

export function useAllPockets(categoryId?: string) {
  return usePocketList(useIsFocused(), categoryId);
}

// The profile workspace is the source of truth, including newly created and edited pockets.
export function usePocketList(enabled: boolean, categoryId?: string) {
  const currentPockets = useFinanceStore((state) => state.pockets);
  const ready = useFinanceStore((state) => state.isHydrated);
  const budgetMonth = useFinanceStore((state) => state.budgetMonth);
  const [hasLoadError, setHasLoadError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!enabled || !ready || (budgetMonth === currentBudgetMonth() && attempt === 0)) return;
    let alive = true;
    void refreshFinancialState()
      .then(() => {
        if (alive) setHasLoadError(false);
      })
      .catch((error) => {
        logException("[Finance] refresh", error);
        if (alive) setHasLoadError(true);
      });
    return () => {
      alive = false;
    };
  }, [enabled, ready, budgetMonth, attempt]);

  const pockets = useMemo(
    () =>
      Object.values(currentPockets)
        .filter((pocket) => !categoryId || pocket.categoryIds?.includes(categoryId))
        .sort((a, b) => b.id.localeCompare(a.id, undefined, { numeric: true })),
    [categoryId, currentPockets]
  );
  return {
    pockets,
    isLoading: enabled && !ready,
    hasLoadError,
    retry: () => setAttempt((value) => value + 1),
  };
}
