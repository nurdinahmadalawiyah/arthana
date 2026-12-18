import { create } from "zustand";
import { Alert } from "react-native";
import i18n from "@/core/i18n";
import { logException } from "@/core/logger/logger";
import { AuthenticationException } from "@/core/errors";
import { financeUseCases } from "@/core/di/finance";
import { useExpenseSubcategoryStore } from "@/features/transactions/presentation/store/expenseSubcategoryStore";
import { emptyFinanceState, type FinanceWorkspace } from "../../domain/entities/finance-state";
import type { FinanceSession } from "../../domain/repositories/finance-repository";
import { createFinanceActions, type FinanceActions } from "../../domain/usecases/finance-actions";
import type { PocketEntity } from "@/features/pockets/domain/entities/pocket-entity";

interface FinanceStoreState extends FinanceWorkspace, FinanceActions {
  showPocket: (pocket: PocketEntity) => void;
  showPockets: (pockets: readonly PocketEntity[]) => void;
}

let financeWriter: FinanceSession["save"] | null = null;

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
    try {
      const previous = get();
      const patch = update(previous);
      if (patch === previous) return false;
      const next = { ...previous, ...patch };
      if (!financeWriter) throw new AuthenticationException("active-profile-required");
      financeWriter(next, previous);
      rawSet(patch);
      return true;
    } catch (error) {
      logException("[Finance] save", error);
      Alert.alert(i18n.t("login.finance_save_error"));
      return false;
    }
  };
  return {
    ...emptyFinanceState(),
    pockets: {},
    categoryAllocations: {},
    showPocket: (pocket) => get().showPockets([pocket]),
    showPockets: (incoming) => {
      const existing = get().pockets;
      const missing = incoming.filter((pocket) => !existing[pocket.id]);
      if (missing.length)
        rawSet({
          pockets: {
            ...existing,
            ...Object.fromEntries(missing.map((pocket) => [pocket.id, pocket])),
          },
        });
    },
    ...createFinanceActions(
      commit,
      () => useExpenseSubcategoryStore.getState().customSubcategories
    ),
  };
});
