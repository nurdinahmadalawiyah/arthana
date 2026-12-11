import { useCallback, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { log } from "@/core/logger/logger";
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
  useEffect(() => {
    void loadExpenseSubcategories().catch((error) => {
      log.error("Failed to load expense categories:", error);
    });
  }, []);

  const getLabel = useCallback(
    (id: ExpenseSubcategory) =>
      id === "other" || isBuiltinExpenseSubcategory(id)
        ? t(`transactions.subcategories.${id}`)
        : (customSubcategories[id]?.name ?? ""),
    [t, customSubcategories]
  );
  return { customSubcategories, getLabel };
}
