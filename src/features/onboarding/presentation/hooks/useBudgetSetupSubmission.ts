import { useCallback, useRef, useState } from "react";
import { BackHandler } from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { useArthanaToast } from "@/shared/components/ui";
import type { QuizSetupSelection } from "@/features/quiz/domain/entities/quiz-setup-selection-entity";
import { submitBudgetSetup } from "../controllers/onboarding-controller";

interface SubmissionParams extends QuizSetupSelection {
  income: unknown;
  allocation: unknown;
  cash: number | null;
}

export function useBudgetSetupSubmission(params: SubmissionParams) {
  const router = useRouter();
  const { t } = useTranslation();
  const { show } = useArthanaToast();
  const savingRef = useRef(false);
  const [saving, setSaving] = useState(false);
  const handleBack = useCallback(() => {
    if (!savingRef.current && router.canGoBack()) router.back();
  }, [router]);

  useFocusEffect(
    useCallback(() => {
      const subscription = BackHandler.addEventListener(
        "hardwareBackPress",
        () => savingRef.current
      );
      return () => subscription.remove();
    }, [])
  );

  const handleSave = async () => {
    if (savingRef.current || params.cash === null) return;
    savingRef.current = true;
    setSaving(true);
    try {
      const outcome = await submitBudgetSetup({ ...params, cash: params.cash });
      if (outcome.status === "saved")
        router.replace(params.methodId === "sinking_fund" ? "/target-setup" : "/setup-complete");
      else if (outcome.status === "warning") {
        show({ variant: "warning", title: t(outcome.messageKey) });
        if (outcome.redirect) router.replace(outcome.redirect);
      } else if (outcome.status === "error") {
        show({ variant: "danger", title: t(outcome.messageKey) });
      }
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  };

  return { saving, handleBack, handleSave };
}
