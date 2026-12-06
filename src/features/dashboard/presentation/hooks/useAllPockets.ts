import { useEffect, useState } from "react";
import { useIsFocused } from "expo-router";
import { log } from "@/core/logger/logger";
import { listAllCategoryPockets } from "../../data/categoryPocketRepository";
import { listDemoPockets, type CategorySubPocket } from "../../domain/categoryDetailConfig";

const DEMO_POCKETS = listDemoPockets();

export function useAllPockets() {
  const isFocused = useIsFocused();
  const [savedPockets, setSavedPockets] = useState<CategorySubPocket[]>([]);
  const [hasLoadError, setHasLoadError] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!isFocused) return;
    let active = true;

    listAllCategoryPockets()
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
  }, [isFocused, attempt]);

  return {
    pockets: [...savedPockets, ...DEMO_POCKETS],
    hasLoadError,
    isLoading,
    retry: () => {
      setHasLoadError(false);
      setIsLoading(true);
      setAttempt((current) => current + 1);
    },
  };
}
