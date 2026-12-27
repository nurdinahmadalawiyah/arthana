import { act, fireEvent, screen } from "expo-router/testing-library";
import { Text } from "react-native";
import * as Native from "react-native";
import { Uniwind } from "uniwind";
import { DatabaseException } from "@/core/errors";
import i18n from "@/core/i18n";
import { PERSONA_PALETTES } from "@/core/theme/persona-palettes";
import { useSessionStore } from "@/features/auth/presentation/store/session-store";
import { InitialBudgetSetupGate } from "@/features/onboarding/presentation/components/InitialBudgetSetupGate";
import { clearQuizAttempt, useQuizStore } from "@/features/quiz/presentation/store/quiz-store";
import type { BudgetingPersonaId } from "@/shared/types/budgeting-persona";
import QuizRoute from "../../../../app/(onboarding)/quiz";
import QuizLoadingRoute from "../../../../app/(onboarding)/quiz-loading";
import RevealRoute from "../../../../app/(onboarding)/reveal";
import {
  button,
  guest,
  openApp,
  press,
  profiles,
  setDeviceLanguage,
  toast,
} from "../../../auth/presentation/screens/app";

jest.mock("@/features/quiz/presentation/components/QuizRetakeConfirmDialog", () =>
  jest.requireActual("@/features/quiz/presentation/components/QuizRetakeConfirmDialog")
);
jest.mock("@/features/quiz/presentation/components/QuizMethodPickerSheet", () =>
  jest.requireActual("@/features/quiz/presentation/components/QuizMethodPickerSheet")
);
jest.mock("expo-image", () => ({ Image: jest.requireActual("react-native").View }));
jest.mock("@/shared/components/ui/mascotAssets", () => ({
  mascotAssets: { kakeibo: { pose_11_tunggu_sebentar: 1 } },
}));

const onboardingProfile = { ...guest, onboarded: false };
const retakeProfile = { ...guest, methodId: "kakeibo" as const };
const recommendation = "rule_50_30_20";
const alternative = "sinking_fund";
const t = (key: string) => i18n.t(key);
const pickerKey = "quiz.reveal.method_picker";
const profile = () => useSessionStore.getState().local.profile;
const attempt = () => useQuizStore.getState().attempt;

function IncomeGate() {
  return (
    <InitialBudgetSetupGate>
      {(method, id) => (
        <Text>
          {id}:{method}
        </Text>
      )}
    </InitialBudgetSetupGate>
  );
}

function CashGate() {
  return (
    <InitialBudgetSetupGate allowCommittedSession>
      {(method, id) => (
        <Text>
          {id}:{method}
        </Text>
      )}
    </InitialBudgetSetupGate>
  );
}

const routes = {
  "(onboarding)/quiz/index": QuizRoute,
  "(onboarding)/quiz-loading/index": QuizLoadingRoute,
  "(onboarding)/reveal/index": RevealRoute,
  "(onboarding)/income-setup/index": IncomeGate,
  "(onboarding)/budget-preview/index": IncomeGate,
  "(onboarding)/cash-setup/index": CashGate,
};

beforeEach(() => {
  clearQuizAttempt();
  profiles.setActiveMethod.mockReset();
  profiles.setActiveMethod.mockResolvedValue(undefined);
});

function expectTheme(method: BudgetingPersonaId) {
  for (const theme of ["light", "dark"]) {
    const palette = PERSONA_PALETTES[method];
    expect(Uniwind.updateCSSVariables).toHaveBeenCalledWith(
      theme,
      expect.objectContaining({
        "--accent": palette.primary,
        "--color-accent": palette.primary,
        "--accent-foreground": palette.onPrimary,
        "--color-accent-foreground": palette.onPrimary,
      })
    );
  }
  expect(Uniwind.updateCSSVariables).toHaveBeenLastCalledWith(
    "light",
    expect.objectContaining({ "--accent": PERSONA_PALETTES[method].primary })
  );
}

async function startFromIntro() {
  await press(t("quiz.intro.cta_a11y"));
  expect(screen).toHavePathname("/quiz");
}

async function answer(step: number, method: BudgetingPersonaId = recommendation) {
  expect(screen.getByText(t(`quiz.questions.q${step}.question`))).toBeOnTheScreen();
  await fireEvent.press(screen.getByText(t(`quiz.questions.q${step}.options.${method}.title`)));
}

async function advance(step: number) {
  await press(t(step === 5 ? "quiz.finish" : "quiz.next"));
}

async function revealFromQuestion(step = 1) {
  for (let index = step; index <= 5; index++) {
    await answer(index);
    await advance(index);
  }
  expect(screen).toHavePathname("/quiz-loading");
  expect(screen.getByRole("progressbar", { name: t("quiz.loading.subtitle") })).toBeBusy();
  await act(async () => {
    await jest.advanceTimersByTimeAsync(1200);
  });
  expect(screen).toHavePathname("/reveal");
  expect(screen.getByText(t(`quiz.reveal.personas.${recommendation}.name`))).toBeOnTheScreen();
  expectTheme(recommendation);
}

async function openPicker() {
  await press(t("quiz.reveal.cta_secondary_a11y"));
}

async function preview(method: BudgetingPersonaId) {
  await fireEvent.press(screen.getByText(t(`${pickerKey}.methods.${method}.title`)));
  expect(screen.getByText(t(`quiz.reveal.personas.${method}.name`))).toBeOnTheScreen();
  expectTheme(method);
}

test("Onboarding validates answers, supports back navigation and passes the chosen method to budget setup", async () => {
  await openApp("/quiz-intro", onboardingProfile, undefined, routes);
  await startFromIntro();
  expect(screen.getByText("1/5")).toBeOnTheScreen();
  expect(button(t("quiz.next"))).toBeDisabled();
  await answer(1, alternative);
  expect(button(t("quiz.next"))).toBeEnabled();
  await advance(1);
  expect(screen.getByText("2/5")).toBeOnTheScreen();
  expect(button(t("quiz.next"))).toBeDisabled();
  await press(t("quiz.back"));
  expect(screen.getByText("1/5")).toBeOnTheScreen();
  expect(button(t("quiz.next"))).toBeEnabled();
  await revealFromQuestion();
  expect(attempt()?.answers.q1).toBe(recommendation);
  expect(attempt()?.result?.recommendedPersonaId).toBe(recommendation);

  await openPicker();
  await preview(alternative);
  expect(attempt()?.selectedPersonaId).toBe(recommendation);
  await fireEvent(screen.getByTestId("sheet"), "accessibilityEscape");
  expectTheme(recommendation);
  expect(screen.queryByTestId("sheet")).toBeNull();

  await openPicker();
  await preview(alternative);
  await press(t(`${pickerKey}.cta_apply_a11y`));
  expect(attempt()?.selectedPersonaId).toBe(alternative);
  expectTheme(alternative);
  await press(t("quiz.reveal.cta_primary_a11y"));
  expect(screen).toHavePathname("/income-setup");
  expect(screen.getByText(`${guest.id}:${alternative}`)).toBeOnTheScreen();
  expect(profile()?.methodId).toBeNull();
  expect(profiles.setActiveMethod).not.toHaveBeenCalled();
});

test("Retake keeps the committed method until a successful save, prevents duplicate saves, and retries", async () => {
  await openApp("/profile", retakeProfile, undefined, routes);
  await fireEvent.press(screen.getByText(t("profile.retake_quiz")));
  await press(t(`${pickerKey}.retake_confirm.cancel`));
  expect(screen).toHavePathname("/profile");
  expect(attempt()).toBeNull();
  await fireEvent.press(screen.getByText(t("profile.retake_quiz")));
  await press(t(`${pickerKey}.retake_confirm.confirm`));
  expect(screen).toHavePathname("/quiz-intro");
  await startFromIntro();
  await revealFromQuestion();
  expect(profile()?.methodId).toBe("kakeibo");

  await openPicker();
  await preview(alternative);
  await press(t(`${pickerKey}.cta_apply_a11y`));

  const save = Promise.withResolvers<void>();
  profiles.setActiveMethod.mockReturnValueOnce(save.promise);
  const saveLabel = t("quiz.reveal.cta_retake_a11y");
  await press(saveLabel);
  expect(button(saveLabel)).toBeBusy();
  await press(saveLabel);
  expect(profiles.setActiveMethod).toHaveBeenCalledTimes(1);
  expect(profiles.setActiveMethod).toHaveBeenCalledWith(alternative);
  await act(async () => save.reject(new DatabaseException("profile-database-failed")));
  expect(toast.show).toHaveBeenCalledWith(
    expect.objectContaining({
      variant: "danger",
      title: t("quiz.errors.save"),
    })
  );
  expect(screen).toHavePathname("/reveal");
  expect(profile()?.methodId).toBe("kakeibo");
  expect(attempt()?.selectedPersonaId).toBe(alternative);
  expectTheme(alternative);

  await press(saveLabel);
  expect(profiles.setActiveMethod).toHaveBeenCalledTimes(2);
  expect(profile()?.methodId).toBe(alternative);
  expect(screen).toHavePathname("/profile");
  expect(attempt()).toBeNull();
  expectTheme(alternative);
});

test("Restart confirmation can be cancelled; confirming clears the result and preview", async () => {
  await openApp("/quiz-intro", retakeProfile, undefined, routes);
  await startFromIntro();
  await revealFromQuestion();
  await openPicker();
  await preview(alternative);
  await press(t(`${pickerKey}.retake_a11y`));
  await press(t(`${pickerKey}.retake_confirm.cancel`));
  expect(screen).toHavePathname("/reveal");
  expectTheme(alternative);
  await press(t(`${pickerKey}.retake_a11y`));
  await press(t(`${pickerKey}.retake_confirm.confirm`));
  expect(screen).toHavePathname("/quiz");
  expect(screen.getByText("1/5")).toBeOnTheScreen();
  expect(button(t("quiz.next"))).toBeDisabled();
  expect(attempt()?.answers).toEqual({});
  expectTheme("kakeibo");
  expect(profiles.setActiveMethod).not.toHaveBeenCalled();
});

test.each(["/quiz", "/quiz-loading", "/reveal", "/income-setup", "/budget-preview", "/cash-setup"])(
  "A missing attempt cannot bypass the quiz via %s",
  async (path) => {
    await openApp(path, onboardingProfile, undefined, routes);
    expect(screen).toHavePathname("/quiz-intro");
    expect(attempt()).toBeNull();
    expect(profiles.setActiveMethod).not.toHaveBeenCalled();
  }
);

test("Tablet quiz supports English questions and answers", async () => {
  jest
    .spyOn(Native, "useWindowDimensions")
    .mockReturnValue({ width: 1024, height: 768, scale: 2, fontScale: 1 });
  setDeviceLanguage("en");
  await openApp("/quiz-intro", onboardingProfile, undefined, routes);
  await startFromIntro();
  expect(screen.getAllByRole("radio")).toHaveLength(5);
  expect(button("Next")).toBeDisabled();
  await answer(1);
  await advance(1);
  expect(screen.getByText("2/5")).toBeOnTheScreen();
});
