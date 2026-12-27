import assert from "node:assert/strict";
import { test } from "node:test";
import { buildMonthlyPlan, validMonthlyPlan } from "@/features/budget/domain/usecases/monthly-plan";
import type { BudgetPeriod } from "@/features/budget/domain/entities/budget-period";
import { BUDGET_CATEGORY_KEYS } from "@/core/utils/budget-category-catalog";
import { decodePocketId } from "@/core/storage/pocket-id";
import { isCalendarDate, toLocalCalendarDate, currentBudgetMonth } from "@/core/utils/date";
import { toPocketEntity } from "@/features/pockets/data/models/pocket-model";

const prior: BudgetPeriod = {
  month: "2025-10",
  method: "kakeibo",
  income: 1001,
  allocations: { "essential-needs": 501, "lifestyle-wants": 250, "saving-investing": 250 },
};
test("rollover copies most recent earlier period, skips future periods, preserves historical allocations", () => {
  const future = { ...prior, month: "2026-12", income: 9999 };
  const periods = { [prior.month]: prior, [future.month]: future };
  const plan = buildMonthlyPlan(periods, "2026-01", "kakeibo", BUDGET_CATEGORY_KEYS);
  assert.deepEqual(plan, { ...prior, month: "2026-01" });
  assert.deepEqual(prior.allocations, {
    "essential-needs": 501,
    "lifestyle-wants": 250,
    "saving-investing": 250,
  });
});
test("new method applies the correct category order and exact odd-rupiah total", () => {
  const plan = buildMonthlyPlan(
    { [prior.month]: prior },
    "2026-01",
    "fire_mode",
    BUDGET_CATEGORY_KEYS
  );
  assert.ok(plan);
  assert.equal(plan.allocations["saving-investing"], 701);
  assert.equal(plan.allocations["essential-needs"], 200);
  assert.equal(validMonthlyPlan(plan), true);
});
test("archived positive allocation or unbalanced plan requires review; no automatic write", () => {
  const archived = { ...prior, allocations: { ...prior.allocations, archived: 100 }, income: 1101 };
  assert.equal(
    buildMonthlyPlan({ [prior.month]: archived }, "2026-01", "kakeibo", BUDGET_CATEGORY_KEYS),
    undefined
  );
  assert.equal(validMonthlyPlan({ ...prior, income: 999 }), false);
});
test("pocket codec rejects malformed, negative, zero and unsafe ids", () => {
  assert.equal(decodePocketId("custom-42"), 42);
  for (const value of [
    "custom--1",
    "custom-0",
    "custom-01",
    "custom-9007199254740992",
    "custom-1.5",
    "custom-1x",
  ])
    assert.equal(decodePocketId(value), undefined);
});
test("stored pocket mapping preserves unknown balance and rejects invalid memberships", () => {
  const row = {
    id: "custom-1",
    name: "Cash",
    balance: null,
    allocated: 0,
    spent: 0,
    iconColor: null,
    categoryIdsJson: '["essential-needs"]',
  };
  assert.equal(toPocketEntity(row).balance, null);
  assert.throws(() => toPocketEntity({ ...row, categoryIdsJson: "[1]" }));
});
test("local date and budget month are calendar based, invalid date cannot be posted", () => {
  const local = new Date(2024, 1, 29, 23, 59);
  assert.equal(toLocalCalendarDate(local), "2024-02-29");
  assert.equal(currentBudgetMonth(local), "2024-02");
  assert.equal(isCalendarDate("2024-02-29"), true);
  assert.equal(isCalendarDate("2025-02-29"), false);
});
