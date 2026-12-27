import { fireEvent, screen } from "expo-router/testing-library";
import i18n from "@/core/i18n";
import { currentBudgetMonth } from "@/core/utils/date";
import { useFinanceStore } from "@/features/finance/presentation";
import MonthlyBudgetRoute from "../../../app/budget";
import { guest, openApp, press } from "../../auth/presentation/screens/app";

const month = currentBudgetMonth();
const plan = {
  month,
  method: "kakeibo" as const,
  income: 10000,
  allocations: { "essential-needs": 5000, "lifestyle-wants": 2500, "saving-investing": 2500 },
};
const saveMonthlyBudget = jest.fn();

beforeEach(() => {
  saveMonthlyBudget.mockReset();
  useFinanceStore.setState(
    {
      ...useFinanceStore.getInitialState(),
      budgetMonth: month,
      budgetPeriods: { [month]: plan },
      isHydrated: true,
      profileId: guest.id,
      saveMonthlyBudget,
    },
    true
  );
});

afterEach(() => useFinanceStore.setState(useFinanceStore.getInitialState(), true));

test("settings opens the monthly editor; an unbalanced budget cannot be saved", async () => {
  await openApp("/settings", { ...guest, methodId: "kakeibo" }, undefined, {
    "budget/index": MonthlyBudgetRoute,
  });
  await press(i18n.t("settings.items.monthly_budget"));
  expect(screen).toHavePathname("/budget");
  const saveLabel = i18n.t("budget.monthly.save");
  expect(screen.getByRole("button", { name: saveLabel })).toBeEnabled();
  await fireEvent.changeText(screen.getByLabelText(i18n.t("budget.preview.income_label")), "12000");
  expect(screen.getByRole("button", { name: saveLabel })).toBeDisabled();
  expect(saveMonthlyBudget).not.toHaveBeenCalled();
});

test("failed monthly save stays on the editor; success returns to settings", async () => {
  saveMonthlyBudget.mockResolvedValueOnce(false).mockResolvedValueOnce(true);
  await openApp("/settings", { ...guest, methodId: "kakeibo" }, undefined, {
    "budget/index": MonthlyBudgetRoute,
  });
  await press(i18n.t("settings.items.monthly_budget"));
  const saveLabel = i18n.t("budget.monthly.save");
  await press(saveLabel);
  expect(screen).toHavePathname("/budget");
  expect(saveMonthlyBudget).toHaveBeenCalledWith(plan);
  await press(saveLabel);
  expect(screen).toHavePathname("/settings");
  expect(saveMonthlyBudget).toHaveBeenCalledTimes(2);
});
