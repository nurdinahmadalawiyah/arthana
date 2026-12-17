import { useEffect, useState } from "react";
import { useIsFocused } from "expo-router";
import { log } from "@/core/logger/logger";
import { pocketUseCases } from "@/core/di/finance";
import { type CategorySubPocket } from "../../domain/categoryDetailConfig";

export function useAllPockets() {
  return usePocketList(useIsFocused());
}

export function usePocketList(enabled: boolean) {
  const [savedPockets, setSavedPockets] = useState<CategorySubPocket[]>([]);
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
          setSavedPockets(pockets);
          setHasLoadError(false);
        }
      })
      .catch((error) => {
        log.error("Failed to load all pockets:", error);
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
    pockets: savedPockets,
    hasLoadError,
    isLoading,
    retry: () => {
      setHasLoadError(false);
      setIsLoading(true);
      setAttempt((current) => current + 1);
    },
  };
}
