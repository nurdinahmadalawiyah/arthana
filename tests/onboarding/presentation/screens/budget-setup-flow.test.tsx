import { act, fireEvent, screen, testRouter } from "expo-router/testing-library";
import * as Native from "react-native";
import { DatabaseException } from "@/core/errors";
import i18n from "@/core/i18n";
import { budgetRepositoryImpl } from "@/features/budget/data/repositories/budget-repository-impl";
import { useSessionStore } from "@/features/auth/presentation/store/session-store";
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
  "(onboarding)/setup-complete/index": CompleteRoute,
};

beforeEach(() => {
  clearQuizAttempt();
  budget.saveSetup.mockReset();
  budget.saveSetup.mockImplementation(async (setup) => {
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

async function advanceToCash() {
  expect(button(t("budget.income.cta_preview"))).toBeDisabled();
  await fireEvent.press(screen.getByText(t("budget.income.presets.4m")));
  await press(t("budget.income.cta_preview"));
  expect(screen).toHavePathname("/budget-preview");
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

test("Actual onboarding routes carry the quiz choice through the income, preview, cash and completion screens", async () => {
  await prepareSetup();
  await advanceToCash();
  await enterCash();
  await press(t("budget.cash_setup.create"));
  expect(budget.saveSetup).toHaveBeenCalledTimes(1);
  expect(budget.saveSetup).toHaveBeenCalledWith({
    profileId: guest.id,
    method,
    income: 4_000_000,
    cash: 0,
    limits: [
      { key: "essential-needs", amount: 2_200_000 },
      { key: "saving-investing", amount: 1_200_000 },
      { key: "lifestyle-wants", amount: 600_000 },
    ],
  });
  expect(profiles.setActiveMethod).not.toHaveBeenCalled();
  expect(screen).toHavePathname("/setup-complete");
  expect(useSessionStore.getState().local.profile).toEqual({ ...guest, methodId: method });
  expect(useQuizStore.getState().attempt).toBeNull();
  await press(t("budget.setup_complete.cta_dashboard_a11y"));
  expect(screen).toHavePathname("/dashboard");
});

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

test.each(["/income-setup", "/budget-preview", "/cash-setup"])(
  "Actual route %s requires an active quiz",
  async (path) => {
    await openApp(path, initialProfile, undefined, routes);
    expect(screen).toHavePathname("/quiz-intro");
    expect(budget.saveSetup).not.toHaveBeenCalled();
  }
);

test.each(["/income-setup", "/budget-preview", "/cash-setup"])(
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
