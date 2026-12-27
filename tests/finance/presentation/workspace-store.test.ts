import assert from "node:assert/strict";
import { mock, test } from "node:test";
import type { FinanceSession } from "@/features/finance/domain/repositories/finance-repository";
import { emptyFinanceState } from "@/features/finance/domain/entities/finance-state";
import { currentBudgetMonth } from "@/core/utils/date";
import type { FinanceWorkspace } from "@/features/finance/domain/entities/finance-state";

function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((done) => {
    resolve = done;
  });
  return { promise, resolve };
}
function workspace(name: string): FinanceWorkspace {
  const budgetMonth = currentBudgetMonth();
  return {
    ...emptyFinanceState(),
    budgetMonth,
    budgetPeriods: {},
    pockets: { "custom-1": { id: "custom-1", name, balance: 10000, spent: 0, allocated: 0 } },
  };
}
const open = mock.fn<(owner: string) => Promise<FinanceSession>>();
mock.module(new URL("../../../src/core/di/finance.ts", import.meta.url), {
  exports: {
    financeUseCases: { openWorkspace: open },
    pocketUseCases: { createCategoryPocket: async () => "custom-2" },
  },
});
mock.module(new URL("../../../src/core/logger/logger.ts", import.meta.url), {
  exports: { logException: () => {} },
});
mock.module(
  new URL(
    "../../../src/features/transactions/presentation/expense-subcategory-api.ts",
    import.meta.url
  ),
  { exports: { useExpenseSubcategoryStore: { getState: () => ({ customSubcategories: {} }) } } }
);
const { useFinanceStore, hydrateFinancialState, clearFinancialState } =
  await import("@/features/finance/presentation/store/finance-store");
const income = {
  title: "Salary",
  type: "income",
  amount: 1000,
  pocketId: "custom-1",
  pocketLabel: "Cash",
  date: "2026-01-01",
  timeLabel: "10:00",
  iconName: "wallet",
  isImpulsive: false,
} as const;

test("late hydration cannot replace another profile and clearing invalidates pending hydration", async () => {
  clearFinancialState();
  const a = deferred<FinanceSession>();
  const b = deferred<FinanceSession>();
  open.mock.mockImplementation((owner) => (owner === "a" ? a.promise : b.promise));
  const first = hydrateFinancialState("a");
  const second = hydrateFinancialState("b");
  b.resolve({ state: workspace("B"), save: async () => {} });
  await second;
  a.resolve({ state: workspace("A"), save: async () => {} });
  await first;
  assert.equal(useFinanceStore.getState().profileId, "b");
  assert.equal(useFinanceStore.getState().pockets["custom-1"].name, "B");
  const pending = deferred<FinanceSession>();
  open.mock.mockImplementation(() => pending.promise);
  const hydration = hydrateFinancialState("c");
  clearFinancialState();
  pending.resolve({ state: workspace("C"), save: async () => {} });
  await hydration;
  assert.equal(useFinanceStore.getState().profileId, null);
  assert.deepEqual(useFinanceStore.getState().pockets, {});
});
test("concurrent finance commands serialize using committed state, failure does not publish patch", async () => {
  clearFinancialState();
  const gate = deferred<void>();
  const started = deferred<void>();
  let writes = 0;
  const save = async (_next: FinanceWorkspace, _previous: FinanceWorkspace) => {
    writes++;
    if (writes === 1) {
      started.resolve();
      await gate.promise;
    }
    if (writes === 3) throw Error("database unavailable");
  };
  open.mock.mockImplementation(async () => ({ state: workspace("Cash"), save }));
  await hydrateFinancialState("a");
  const current = useFinanceStore.getState();
  const first = current.recordTransaction(income, current.pockets["custom-1"]);
  const second = current.recordTransaction(income, current.pockets["custom-1"]);
  await started.promise;
  assert.equal(writes, 1);
  assert.equal(useFinanceStore.getState().pockets["custom-1"].balance, 10000);
  gate.resolve();
  assert.deepEqual(await Promise.all([first, second]), [true, true]);
  assert.equal(useFinanceStore.getState().pockets["custom-1"].balance, 12000);
  assert.equal(new Set(useFinanceStore.getState().transactions.map((tx) => tx.id)).size, 2);
  assert.equal(await current.recordTransaction(income, current.pockets["custom-1"]), false);
  assert.equal(useFinanceStore.getState().pockets["custom-1"].balance, 12000);
  assert.ok(useFinanceStore.getState().saveFailure);
});
