import { useShallow } from "zustand/react/shallow";
import { clearQuizAttempt, selectQuizSetupSelection, useQuizStore } from "../store/quiz-store";
import { discardQuizAttempt } from "./quiz-preview-theme";

// Expose only the selection and lifecycle actions needed by onboarding.
export function useQuizSetupSelection(profileId: string | undefined) {
  return useQuizStore(useShallow((state) => selectQuizSetupSelection(state, profileId)));
}

export const quizSession = {
  getSetupSelection: (profileId: string | undefined) =>
    selectQuizSetupSelection(useQuizStore.getState(), profileId),
  clearAttempt: clearQuizAttempt,
  discardAttempt: discardQuizAttempt,
};
