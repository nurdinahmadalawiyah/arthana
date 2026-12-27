import { currentBudgetMonth } from "@/core/utils/date";
import { create } from "zustand";
import { logException } from "@/core/logger/logger";
import { AuthenticationException, toFailure, type AppFailure } from "@/core/errors";
import { validatePocketDetails } from "@/features/pockets/domain/pocket-validation";
import type { NewCategoryPocket } from "@/features/pockets/domain/pocket-config";
import { financeUseCases, pocketUseCases } from "@/core/di/finance";
import { useExpenseSubcategoryStore } from "@/features/transactions/presentation/expense-subcategory-api";
import { emptyFinanceState, type FinanceWorkspace } from "../../domain/entities/finance-state";
import type { FinanceSession } from "../../domain/repositories/finance-repository";
import { createFinanceActions, type FinanceActions } from "../../domain/usecases/finance-actions";
import type { PocketEntity } from "@/features/pockets/domain/entities/pocket-entity";

interface FinanceStoreState extends FinanceWorkspace, FinanceActions {
  saveFailure: AppFailure | null;
  profileId: string | null;
  isHydrated: boolean;
  createPocket: (pocket: NewCategoryPocket) => Promise<void>;
}

let generation = 0;
let pendingCommit = Promise.resolve();
let financeWriter: FinanceSession["save"] | null = null;

const NO_ALLOCATIONS: Partial<Record<string, number>> = {};
export const selectCurrentAllocations = (state: FinanceWorkspace) =>
  state.budgetPeriods[currentBudgetMonth()]?.allocations ?? NO_ALLOCATIONS;
export function clearFinancialState() {
  generation++;
  financeWriter = null;
  useFinanceStore.setState({
    ...emptyFinanceState(),
    pockets: {},
    budgetPeriods: {},
    budgetMonth: currentBudgetMonth(),
    profileId: null,
    isHydrated: false,
    saveFailure: null,
  });
}

export async function hydrateFinancialState(userId: string) {
  if (useFinanceStore.getState().profileId === userId && financeWriter) {
    return refreshFinancialState();
  }
  clearFinancialState();
  const request = ++generation;
  financeWriter = null;
  await pendingCommit;
  const workspace = await financeUseCases.openWorkspace(userId);
  if (request !== generation) return;
  financeWriter = workspace.save;
  useFinanceStore.setState({ ...workspace.state, profileId: userId, isHydrated: true });
}

export async function refreshFinancialState() {
  const owner = useFinanceStore.getState().profileId;
  const request = generation;
  if (!owner || !financeWriter) return;
  const refresh = pendingCommit.then(async () => {
    if (request !== generation) return;
    const workspace = await financeUseCases.openWorkspace(owner);
    if (request !== generation) return;
    financeWriter = workspace.save;
    useFinanceStore.setState(workspace.state);
  });
  pendingCommit = refresh.then(
    () => undefined,
    () => undefined
  );
  return refresh;
}

export const useFinanceStore = create<FinanceStoreState>((rawSet, get) => {
  const commit = (update: (state: FinanceWorkspace) => Partial<FinanceWorkspace>) => {
    const request = generation;
    const result = pendingCommit.then(async () => {
      try {
        const writer = financeWriter;
        if (!writer || request !== generation)
          throw new AuthenticationException("active-profile-required");
        const previous = get();
        const patch = update(previous);
        if (patch === previous) return false;
        const next = { ...previous, ...patch };
        await writer(next, previous);
        if (request !== generation) return false;
        rawSet(patch);
        return true;
      } catch (error) {
        logException("[Finance] save", error);
        if (request === generation) rawSet({ saveFailure: toFailure(error) });
        return false;
      }
    });
    pendingCommit = result.then(() => undefined);
    return result;
  };
  return {
    ...emptyFinanceState(),
    saveFailure: null,
    pockets: {},
    budgetPeriods: {},
    budgetMonth: currentBudgetMonth(),
    profileId: null,
    isHydrated: false,
    createPocket: async (values) => {
      const request = generation;
      const owner = get().profileId;
      const created = pendingCommit.then(async () => {
        if (!owner || !financeWriter || request !== generation)
          throw new AuthenticationException("active-profile-required");
        const validated = validatePocketDetails(values);
        const id = await pocketUseCases.createCategoryPocket(validated, owner);
        if (request !== generation) return;
        const pocket: PocketEntity = {
          ...validated,
          id,
          spent: 0,
          allocated: 0,
          reservedSavings: 0,
        };
        rawSet({ pockets: { ...get().pockets, [id]: pocket } });
      });
      pendingCommit = created.then(
        () => undefined,
        () => undefined
      );
      await created;
    },
    ...createFinanceActions(
      commit,
      () => useExpenseSubcategoryStore.getState().customSubcategories
    ),
  };
});
