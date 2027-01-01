import assert from "node:assert/strict";
import { after, mock, test } from "node:test";
import { inspector, sqlite } from "../../auth/data/sqlite-fixture";
import { currentBudgetMonth, shiftCalendarDate, toLocalCalendarDate } from "@/core/utils/date";
import { createBudgetUseCases } from "@/features/budget/domain/usecases/budget-setup";
import { createFinanceActions } from "@/features/finance/domain/usecases/finance-actions";
import type { FinanceWorkspace } from "@/features/finance/domain/entities/finance-state";
import type { CashflowDraft } from "@/features/transactions/domain/transactionConfig";

mock.module("expo-sqlite", { exports: sqlite });
mock.module(new URL("../../../src/core/logger/logger.ts", import.meta.url), {
  exports: { log: { info: () => {}, error: () => {} }, logException: () => {} },
});
const { localProfileRepositoryImpl: profiles } =
  await import("@/features/auth/data/repositories/local-profile-repository-impl");
const { budgetRepositoryImpl } =
  await import("@/features/budget/data/repositories/budget-repository-impl");
const { pocketRepositoryImpl } =
  await import("@/features/pockets/data/repositories/pocket-repository-impl");
const { financeRepositoryImpl } =
  await import("@/features/finance/data/repositories/finance-repository-impl");
after(() => {
  if (inspector.isOpen) inspector.close();
});

test("SQLite finance snapshot and ledger writes are owner scoped, atomic and month aware", async (t) => {
  const profile = await profiles.saveGuestProfile("Ledger");
  const month = currentBudgetMonth();
  await createBudgetUseCases(budgetRepositoryImpl).saveInitialSetup(
    profile.id,
    "kakeibo",
    10000,
    [5000, 2500, 2500],
    10000
  );
  // Add a later plan; it must never become the current plan by virtue of being latest.
  inspector
    .prepare(
      "INSERT INTO budget_periods(id,user_id,method_id,month_start,planned_income_rp) VALUES ('future',?,'fire_mode','2099-01-01',99999)"
    )
    .run(profile.id);
  inspector
    .prepare(
      "INSERT INTO budget_limits(user_id,budget_period_id,category_id,limit_rp) SELECT user_id,'future',id,33333 FROM budget_categories WHERE user_id=?"
    )
    .run(profile.id);
  const targetId = await pocketRepositoryImpl.createCategoryPocket(
    {
      name: "Bank",
      type: "bank",
      balance: 2000,
      iconName: "bank",
      categoryIds: ["essential-needs"],
    },
    profile.id
  );
  const session = await financeRepositoryImpl.openFinanceState(profile.id);
  let state = session.state;
  const cash = Object.values(state.pockets).find((pocket) => pocket.id !== targetId)!;
  const bank = state.pockets[targetId];
  assert.equal(state.budgetPeriods[month].allocations["essential-needs"], 5000);
  assert.equal(state.budgetPeriods["2099-01"].income, 99999);
  assert.deepEqual(
    await budgetRepositoryImpl.loadBudgetAllocations(month),
    state.budgetPeriods[month].allocations
  );
  const actions = createFinanceActions(
    async (update) => {
      try {
        const patch = update(state);
        if (patch === state) return false;
        const next: FinanceWorkspace = { ...state, ...patch };
        await session.save(next, state);
        state = next;
        return true;
      } catch {
        return false;
      }
    },
    () => ({})
  );
  const draft: CashflowDraft = {
    type: "expense",
    title: "Groceries",
    amount: 1000,
    pocketId: cash.id,
    pocketLabel: cash.name,
    date: toLocalCalendarDate(),
    timeLabel: "10:00",
    iconName: "wallet",
    subcategoryId: "groceries",
    isImpulsive: false,
  };
  await t.test("post expense, edit amount and reverse persisted ledger", async () => {
    assert.equal(await actions.recordTransaction(draft, cash), true);
    assert.equal(state.pockets[cash.id].balance, 9000);
    assert.equal(
      await actions.editTransaction({ ...state.transactions[0], amount: 2000 }, cash),
      true
    );
    assert.equal(state.pockets[cash.id].balance, 8000);
    assert.equal(await actions.deleteTransaction(state.transactions[0].id), true);
    assert.equal(state.pockets[cash.id].balance, 10000);
    assert.equal(
      (await financeRepositoryImpl.openFinanceState(profile.id)).state.pockets[cash.id].balance,
      10000
    );
  });
  await t.test(
    "transfer and goal contribution persist together; invalid goal cannot write",
    async () => {
      assert.equal(
        await actions.recordTransfer({ ...draft, title: "Transfer", amount: 3000 }, cash, bank),
        true
      );
      assert.equal(state.pockets[cash.id].balance, 7000);
      assert.equal(state.pockets[bank.id].balance, 5000);
      assert.equal(
        await actions.createGoal({ name: "  ", icon: "heart", targetAmount: 100, deadline: null }),
        false
      );
      assert.equal(
        await actions.createGoal({
          name: "Emergency",
          icon: "heart",
          targetAmount: 7000,
          deadline: null,
        }),
        true
      );
      const goalId = state.goals[0].id;
      const contribution = { amount: 6000, date: draft.date };
      const warning = await actions.recordContribution(goalId, contribution, cash);
      assert.ok(typeof warning === "object");
      assert.deepEqual(warning, {
        month,
        method: "kakeibo",
        budget: 2500,
        remaining: 2500,
        amount: 6000,
        totalAfter: 6000,
        excess: 3500,
      });
      const pending = (await financeRepositoryImpl.openFinanceState(profile.id)).state;
      assert.equal(pending.goals[0].contributions.length, 0);
      assert.equal(await actions.recordContribution(goalId, contribution, cash, warning), true);
      const reloaded = (await financeRepositoryImpl.openFinanceState(profile.id)).state;
      assert.equal(reloaded.goals[0].contributions.length, 1);
      assert.equal(reloaded.goals[0].contributions[0].amount, 6000);
      assert.equal(reloaded.pockets[cash.id].balance, 7000);
      assert.equal(await actions.archiveGoal("nonexistent"), false);
    }
  );
  await t.test(
    "a past expense without a budget period updates the balance and keeps its date",
    async () => {
      const before = (await financeRepositoryImpl.openFinanceState(profile.id)).state;
      const date = "2000-01-01";
      assert.equal(await actions.recordTransaction({ ...draft, date }, cash), true);
      const after = (await financeRepositoryImpl.openFinanceState(profile.id)).state;
      assert.deepEqual(after.budgetPeriods, before.budgetPeriods);
      assert.equal(after.transactions[0].date, date);
      assert.equal(after.pockets[cash.id].balance, 6000);
      assert.equal(await actions.deleteTransaction(after.transactions[0].id), true);
    }
  );
  await t.test(
    "monthly save changes current plan only, leaves pockets and future plan intact",
    async () => {
      const plan = state.budgetPeriods[month];
      assert.equal(
        await actions.saveMonthlyBudget({
          ...plan,
          income: 12000,
          allocations: {
            "essential-needs": 6000,
            "lifestyle-wants": 3000,
            "saving-investing": 3000,
          },
        }),
        true
      );
      const reloaded = (await financeRepositoryImpl.openFinanceState(profile.id)).state;
      assert.equal(reloaded.budgetPeriods[month].allocations["essential-needs"], 6000);
      assert.equal(reloaded.budgetPeriods["2099-01"].income, 99999);
      assert.equal(reloaded.pockets[cash.id].balance, 7000);
    }
  );
  await t.test("SQLite rollback restores prior pocket after a later write fails", async () => {
    const before = (await financeRepositoryImpl.openFinanceState(profile.id)).state;
    const invalid = {
      ...before,
      pockets: { ...before.pockets, [cash.id]: { ...before.pockets[cash.id], balance: 123 } },
      goals: [
        ...before.goals,
        {
          id: "bad",
          name: "Bad",
          icon: "heart" as const,
          targetAmount: -1,
          deadline: null,
          contributions: [],
        },
      ],
    };
    await assert.rejects(() => session.save(invalid, before));
    assert.deepEqual((await financeRepositoryImpl.openFinanceState(profile.id)).state, before);
  });
  await t.test(
    "rollover copies the last past plan once and never selects a future plan",
    async () => {
      const previousMonth = shiftCalendarDate(month + "-01", -1).slice(0, 7);
      const before = (await financeRepositoryImpl.openFinanceState(profile.id)).state;
      const currentId = inspector
        .prepare("SELECT id FROM budget_periods WHERE user_id=? AND month_start=?")
        .get(profile.id, month + "-01")!.id as string;
      const previousId = profile.id + ":" + previousMonth + "-01";
      inspector
        .prepare(
          "INSERT INTO budget_periods(id,user_id,method_id,month_start,planned_income_rp) SELECT ?,user_id,method_id,?,planned_income_rp FROM budget_periods WHERE user_id=? AND id=?"
        )
        .run(previousId, previousMonth + "-01", profile.id, currentId);
      inspector
        .prepare(
          "UPDATE budget_limits SET budget_period_id=? WHERE user_id=? AND budget_period_id=?"
        )
        .run(previousId, profile.id, currentId);
      inspector
        .prepare("DELETE FROM budget_periods WHERE user_id=? AND id=?")
        .run(profile.id, currentId);
      const [first, second] = await Promise.all([
        financeRepositoryImpl.openFinanceState(profile.id),
        financeRepositoryImpl.openFinanceState(profile.id),
      ]);
      assert.deepEqual(first.state.budgetPeriods[previousMonth], {
        ...before.budgetPeriods[month],
        month: previousMonth,
      });
      assert.deepEqual(first.state.budgetPeriods[month], before.budgetPeriods[month]);
      assert.deepEqual(first.state.budgetPeriods, second.state.budgetPeriods);
      assert.deepEqual(first.state.pockets, before.pockets);
      assert.deepEqual(first.state.goals, before.goals);
      assert.equal(
        inspector
          .prepare("SELECT count(*) AS total FROM budget_periods WHERE user_id=? AND month_start=?")
          .get(profile.id, month + "-01")?.total,
        1
      );
    }
  );
  await t.test("stale owner fails before any writes", async () => {
    await assert.rejects(() => financeRepositoryImpl.openFinanceState("different-owner"));
    await assert.rejects(() =>
      pocketRepositoryImpl.createCategoryPocket(
        {
          name: "Foreign",
          type: "cash",
          balance: 0,
          iconName: "cash",
          categoryIds: ["essential-needs"],
        },
        "different-owner"
      )
    );
    assert.equal(inspector.prepare("SELECT count(*) AS total FROM pockets").get()?.total, 2);
  });
});
