import { create } from "zustand";
import { Alert } from "react-native";
import i18n from "@/core/i18n";
import { log } from "@/core/logger/logger";
import { financeUseCases } from "@/core/di/finance";
import { useExpenseSubcategoryStore } from "@/features/transactions/presentation/store/expenseSubcategoryStore";
import {
  emptyFinanceState,
  type FinanceState,
  type FinanceWorkspace,
} from "../../domain/entities/finance-state";
import type { FinanceSession } from "../../domain/repositories/finance-repository";
import { createFinanceActions, type FinanceActions } from "../../domain/usecases/finance-actions";
import type { CategorySubPocket } from "../../domain/categoryDetailConfig";

interface FinanceStoreState extends FinanceWorkspace, FinanceActions {
  showPocket: (pocket: CategorySubPocket) => void;
}

let financeWriter: FinanceSession["save"] | null = null;

function persistedState(state: FinanceWorkspace): FinanceState {
  const { edits, transactions, transactionSequence, transactionAdjustments, goals, goalSequence } =
    state;
  return { edits, transactions, transactionSequence, transactionAdjustments, goals, goalSequence };
}

export function clearFinancialState() {
  financeWriter = null;
  useFinanceStore.setState({ ...emptyFinanceState(), pockets: {}, categoryAllocations: {} });
}

export async function hydrateFinancialState(userId: string) {
  clearFinancialState();
  const workspace = await financeUseCases.openWorkspace(userId);
  useFinanceStore.setState(workspace.state);
  financeWriter = workspace.save;
}

export const useFinanceStore = create<FinanceStoreState>((rawSet, get) => {
  const commit = (update: (state: FinanceWorkspace) => Partial<FinanceWorkspace>) => {
    const previous = get();
    const patch = update(previous);
    if (patch === previous) return false;
    const next = { ...previous, ...patch };
    try {
      if (!financeWriter) throw new Error("No active financial profile.");
      financeWriter(persistedState(next), patch.categoryAllocations);
      rawSet(patch);
      return true;
    } catch (error) {
      log.error("Failed to persist financial state:", error);
      Alert.alert(i18n.t("login.finance_save_error"));
      return false;
    }
  };
  return {
    ...emptyFinanceState(),
    pockets: {},
    categoryAllocations: {},
    showPocket: (pocket) =>
      rawSet(({ pockets }) => ({ pockets: { ...pockets, [pocket.id]: pocket } })),
    ...createFinanceActions(
      commit,
      () => useExpenseSubcategoryStore.getState().customSubcategories
    ),
  };
});
