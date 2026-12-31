import { act, fireEvent, screen, testRouter } from "expo-router/testing-library";
import * as Native from "react-native";
import { DatabaseException } from "@/core/errors";
import { financeUseCases } from "@/core/di/finance";
import { currentBudgetMonth } from "@/core/utils/date";
import i18n from "@/core/i18n";
import { budgetRepositoryImpl } from "@/features/budget/data/repositories/budget-repository-impl";
import { hydrateProfile } from "@/features/auth/presentation/services/session-profile-lifecycle";
import { useSessionStore } from "@/features/auth/presentation/store/session-store";
import {
  clearFinancialState,
  hydrateFinancialState,
  useFinanceStore,
} from "@/features/finance/presentation";
import {
  emptyFinanceState,
  type FinanceWorkspace,
} from "@/features/finance/domain/entities/finance-state";
import type { FinanceSession } from "@/features/finance/domain/repositories/finance-repository";
import {
  advanceQuiz,
  selectQuizAnswer,
  startQuiz,
} from "@/features/quiz/presentation/controllers/quiz-controller";
import { clearQuizAttempt, useQuizStore } from "@/features/quiz/presentation/store/quiz-store";
import type { BudgetingPersonaId } from "@/shared/types/budgeting-persona";
import IncomeRoute from "../../../../app/(onboarding)/income-setup";
import PreviewRoute from "../../../../app/(onboarding)/budget-preview";
import CashRoute from "../../../../app/(onboarding)/cash-setup";
import TargetRoute from "../../../../app/(onboarding)/target-setup";
import CompleteRoute from "../../../../app/(onboarding)/setup-complete";
import {
  button,
  guest,
  openApp,
  press,
  profiles,
  toast,
} from "../../../auth/presentation/screens/app";

jest.mock("@/features/budget/data/repositories/budget-repository-impl", () => ({
  budgetRepositoryImpl: { saveSetup: jest.fn(), loadBudgetAllocations: jest.fn() },
}));
jest.mock("@/core/di/finance", () => ({
  financeUseCases: { openWorkspace: jest.fn() },
  budgetUseCases: jest
    .requireActual("@/features/budget/domain/usecases/budget-setup")
    .createBudgetUseCases(
      jest.requireMock("@/features/budget/data/repositories/budget-repository-impl")
        .budgetRepositoryImpl
    ),
}));

const budget = jest.mocked(budgetRepositoryImpl);
const t = (key: string) => i18n.t(key);
const initialProfile = { ...guest, onboarded: false };
const method = "sinking_fund";
const routes = {
  "(onboarding)/income-setup/index": IncomeRoute,
  "(onboarding)/budget-preview/index": PreviewRoute,
  "(onboarding)/cash-setup/index": CashRoute,
  "(onboarding)/target-setup/index": TargetRoute,
  "(onboarding)/setup-complete/index": CompleteRoute,
};
let storedWorkspace: FinanceWorkspace;
const saveFinance = jest.fn<
  ReturnType<FinanceSession["save"]>,
  Parameters<FinanceSession["save"]>
>();

beforeEach(() => {
  clearQuizAttempt();
  clearFinancialState();
  storedWorkspace = {
    ...emptyFinanceState(),
    pockets: {},
    budgetPeriods: {},
    budgetMonth: currentBudgetMonth(),
  };
  saveFinance.mockReset();
  saveFinance.mockImplementation(async (next) => {
    storedWorkspace = next;
  });
  jest.mocked(financeUseCases.openWorkspace).mockImplementation(async () => ({
    state: storedWorkspace,
    save: saveFinance,
  }));
  jest.mocked(hydrateProfile).mockImplementation(async (profile) => {
    await hydrateFinancialState(profile.id);
  });
  budget.saveSetup.mockReset();
  budget.saveSetup.mockImplementation(async (setup) => {
    const month = currentBudgetMonth();
    storedWorkspace = {
      ...storedWorkspace,
      pockets: {
        cash: {
          id: "cash",
          name: "Cash",
          type: "cash",
          balance: setup.cash,
          reservedSavings: 0,
          spent: 0,
          allocated: 0,
        },
      },
      budgetPeriods: {
        [month]: {
          month,
          method: setup.method,
          income: setup.income,
          allocations: Object.fromEntries(setup.limits.map(({ key, amount }) => [key, amount])),
        },
      },
    };
    profiles.getLocalProfile.mockResolvedValue({ ...guest, methodId: setup.method });
    return setup.profileId;
  });
});

async function prepareSetup(selected: BudgetingPersonaId = method) {
  await openApp("/quiz-intro", initialProfile, undefined, routes);
  await act(async () => {
    startQuiz();
    const attempt = useQuizStore.getState().attempt;
    if (!attempt) throw new Error("Quiz attempt missing");
    const questions = attempt.config.questions;
    for (const [index, question] of questions.entries()) {
      selectQuizAnswer(question.id, selected);
      advanceQuiz(index);
    }
  });
  await testRouter.push("/income-setup");
  expect(screen).toHavePathname("/income-setup");
}

async function advanceToCash(adjustSinkingFund = false) {
  expect(button(t("budget.income.cta_preview"))).toBeDisabled();
  await fireEvent.press(screen.getByText(t("budget.income.presets.4m")));
  await press(t("budget.income.cta_preview"));
  expect(screen).toHavePathname("/budget-preview");
  if (adjustSinkingFund) {
    await press(
      i18n.t("budget.preview.decrease_a11y", {
        label: t("budget.preview.buckets.sinking_fund.bucket1"),
      })
    );
    await press(
      i18n.t("budget.preview.increase_a11y", {
        label: t("budget.preview.buckets.sinking_fund.bucket2"),
      })
    );
  }
  await press(t("budget.preview.cta_apply_a11y"));
  expect(screen).toHavePathname("/cash-setup");
}

async function enterCash() {
  expect(button(t("budget.cash_setup.create"))).toBeDisabled();
  await press(t("budget.cash_setup.balance_label"));
  await press("0");
  await press(t("currency_keypad.done"));
  expect(button(t("budget.cash_setup.create"))).toBeEnabled();
}

test.each(["sinking_fund", "rule_50_30_20"] as const)(
  "Actual onboarding routes persist the %s budget, offer an optional goal only for Sinking Fund and complete the setup",
  async (selected) => {
    await prepareSetup(selected);
    await advanceToCash(selected === method);
    await enterCash();
    await press(t("budget.cash_setup.create"));
    expect(budget.saveSetup).toHaveBeenCalledTimes(1);
    expect(budget.saveSetup).toHaveBeenCalledWith({
      profileId: guest.id,
      method: selected,
      income: 4_000_000,
      cash: 0,
      limits:
        selected === method
          ? [
              { key: "essential-needs", amount: 2_000_000 },
              { key: "saving-investing", amount: 1_400_000 },
              { key: "lifestyle-wants", amount: 600_000 },
            ]
          : [
              { key: "essential-needs", amount: 2_000_000 },
              { key: "lifestyle-wants", amount: 1_200_000 },
              { key: "saving-investing", amount: 800_000 },
            ],
    });
    expect(profiles.setActiveMethod).not.toHaveBeenCalled();
    if (selected === method) {
      expect(screen).toHavePathname("/target-setup");
      expect(useSessionStore.getState().local.profile?.onboarded).toBe(true);
      expect(saveFinance).not.toHaveBeenCalled();
      await press(t("budget.target_setup.create"));
      expect(button(t("budget.target_setup.save"))).toBeDisabled();
      await fireEvent.changeText(screen.getByLabelText(t("goals.form.name")), "Laptop baru");
      await press(t("goals.form.amount"));
      await press("2");
      await press("5");
      await press(t("currency_keypad.triple_zero"));
      await press(t("currency_keypad.double_zero"));
      await press(t("currency_keypad.done"));
      expect(screen.getByText(i18n.t("goals.plan.budget_estimate", { count: 2 }))).toBeTruthy();
      const initialWorkspace = storedWorkspace;
      saveFinance.mockRejectedValueOnce(new DatabaseException("finance-database-failed"));
      await press(t("budget.target_setup.save"));
      expect(screen).toHavePathname("/target-setup");
      expect(storedWorkspace.goals).toEqual([]);
      expect(button(t("budget.target_setup.save"))).toBeEnabled();
      await press(t("budget.target_setup.save"));
      expect(saveFinance).toHaveBeenCalledTimes(2);
      expect(storedWorkspace.goals).toEqual([
        {
          id: "goal-1",
          name: "Laptop baru",
          icon: "goalsOutline",
          targetAmount: 2_500_000,
          deadline: null,
          contributions: [],
        },
      ]);
      expect(storedWorkspace.budgetPeriods).toEqual(initialWorkspace.budgetPeriods);
      expect(storedWorkspace.pockets).toEqual(initialWorkspace.pockets);
      expect(storedWorkspace.transactions).toEqual(initialWorkspace.transactions);
      expect(useFinanceStore.getState().goals).toEqual(storedWorkspace.goals);
    } else {
      expect(saveFinance).not.toHaveBeenCalled();
    }
    expect(screen).toHavePathname("/setup-complete");
    expect(useSessionStore.getState().local.profile).toEqual({ ...guest, methodId: selected });
    expect(useQuizStore.getState().attempt).toBeNull();
    await press(t("budget.setup_complete.cta_dashboard_a11y"));
    expect(screen).toHavePathname("/dashboard");
  }
);

test("Cash save blocks duplicate submissions and retries after a database failure", async () => {
  await prepareSetup();
  await advanceToCash();
  await enterCash();
  const save = Promise.withResolvers<string>();
  budget.saveSetup.mockReturnValueOnce(save.promise);
  const label = t("budget.cash_setup.create");
  await press(label);
  expect(button(label)).toBeDisabled();
  await press(label);
  expect(budget.saveSetup).toHaveBeenCalledTimes(1);
  await act(async () => save.reject(new DatabaseException("budget-database-failed")));
  expect(toast.show).toHaveBeenCalledWith(
    expect.objectContaining({ variant: "danger", title: t("login.setup_error") })
  );
  expect(screen).toHavePathname("/cash-setup");
  expect(useSessionStore.getState().local.profile?.onboarded).toBe(false);
  await press(label);
  expect(budget.saveSetup).toHaveBeenCalledTimes(2);
  expect(screen).toHavePathname("/target-setup");
  await press(t("budget.target_setup.create"));
  await press(t("goals.close"));
  await press(t("budget.target_setup.skip"));
  expect(saveFinance).not.toHaveBeenCalled();
  expect(screen).toHavePathname("/setup-complete");
});

test("Invalid route parameters cannot persist a budget", async () => {
  await prepareSetup();
  await testRouter.push("/cash-setup?income=4000000&allocation=1%2C2%2C3");
  expect(screen).toHavePathname("/cash-setup");
  await enterCash();
  await press(t("budget.cash_setup.create"));
  expect(toast.show).toHaveBeenCalledWith(
    expect.objectContaining({ variant: "warning", title: t("login.setup_invalid") })
  );
  expect(budget.saveSetup).not.toHaveBeenCalled();
  expect(screen).toHavePathname("/cash-setup");
});

test("Allocation edits must balance the income, including on tablet", async () => {
  jest
    .spyOn(Native, "useWindowDimensions")
    .mockReturnValue({ width: 1024, height: 768, scale: 2, fontScale: 1 });
  await prepareSetup();
  await fireEvent.press(screen.getByText(t("budget.income.presets.4m")));
  await press(t("budget.income.cta_preview"));
  const label = i18n.t("budget.preview.buckets.sinking_fund.bucket1");
  const apply = t("budget.preview.cta_apply_a11y");
  await press(i18n.t("budget.preview.increase_a11y", { label }));
  expect(button(apply)).toBeDisabled();
  await press(t("budget.preview.reset_split"));
  expect(button(apply)).toBeEnabled();
  expect(budget.saveSetup).not.toHaveBeenCalled();
});

test.each(["/income-setup", "/budget-preview", "/cash-setup", "/target-setup"])(
  "Actual route %s requires an active quiz",
  async (path) => {
    await openApp(path, initialProfile, undefined, routes);
    expect(screen).toHavePathname("/quiz-intro");
    expect(budget.saveSetup).not.toHaveBeenCalled();
  }
);

test.each(["/income-setup", "/budget-preview", "/cash-setup", "/target-setup"])(
  "Actual route %s cannot reopen initial setup after onboarding",
  async (path) => {
    await openApp(path, { ...guest, methodId: method }, undefined, routes);
    expect(screen).toHavePathname("/dashboard");
    expect(budget.saveSetup).not.toHaveBeenCalled();
  }
);

test("Changing the active profile clears the in-memory quiz selection before saving", async () => {
  await prepareSetup();
  expect(useQuizStore.getState().attempt?.profileId).toBe(guest.id);
  await act(async () => {
    useSessionStore.setState({
      local: { status: "ready", profile: { ...initialProfile, id: "replacement" } },
    });
  });
  expect(useQuizStore.getState().attempt).toBeNull();
  expect(budget.saveSetup).not.toHaveBeenCalled();
});
