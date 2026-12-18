import { useEffect, useMemo, useState } from "react";
import { useIsFocused } from "expo-router";
import { logException } from "@/core/logger/logger";
import { pocketUseCases } from "@/core/di/finance";
import { useFinanceStore } from "@/features/finance/presentation/store/finance-store";
import type { PocketEntity } from "../../domain/entities/pocket-entity";

export function useAllPockets() {
  return usePocketList(useIsFocused());
}

export function usePocketList(enabled: boolean) {
  const currentPockets = useFinanceStore((state) => state.pockets);
  const [savedPockets, setSavedPockets] = useState<PocketEntity[]>([]);
  const [hasLoadError, setHasLoadError] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!enabled) return;
    let active = true;

    pocketUseCases
      .listAllCategoryPockets()
      .then((pockets) => {
        if (active) {
          useFinanceStore.getState().showPockets(pockets);
          setSavedPockets(pockets);
          setHasLoadError(false);
        }
      })
      .catch((error) => {
        logException("[Pockets] list", error);
        if (active) setHasLoadError(true);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [enabled, attempt]);

  return {
    pockets: useMemo(
      () => savedPockets.map((pocket) => currentPockets[pocket.id] ?? pocket),
      [savedPockets, currentPockets]
    ),
    hasLoadError,
    isLoading,
    retry: () => {
      setHasLoadError(false);
      setIsLoading(true);
      setAttempt((current) => current + 1);
    },
  };
}
