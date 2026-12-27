import { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { logException } from "@/core/logger/logger";
import {
  isBuiltinExpenseSubcategory,
  type ExpenseSubcategory,
} from "../../domain/transactionConfig";
import {
  loadExpenseSubcategories,
  useExpenseSubcategoryStore,
} from "../store/expenseSubcategoryStore";

export function useExpenseSubcategories() {
  const { t } = useTranslation();
  const customSubcategories = useExpenseSubcategoryStore((state) => state.customSubcategories);
  const [hasLoadError, setHasLoadError] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let active = true;
    void loadExpenseSubcategories()
      .then(() => {
        if (active) setHasLoadError(false);
      })
      .catch((error) => {
        logException("[Transactions] load-subcategories", error);
        if (active) setHasLoadError(true);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [attempt]);
  const retry = () => {
    setIsLoading(true);
    setHasLoadError(false);
    setAttempt((current) => current + 1);
  };
  const getLabel = useCallback(
    (id: ExpenseSubcategory) =>
      id === "other" || isBuiltinExpenseSubcategory(id)
        ? t(`transactions.subcategories.${id}`)
        : (customSubcategories[id]?.name ?? t("transactions.subcategory_unavailable")),
    [t, customSubcategories]
  );
  return { customSubcategories, getLabel, isLoading, hasLoadError, retry };
}
