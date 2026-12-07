import React, { useEffect, useMemo, useState } from "react";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { applyPersonaAccentTheme, resetDefaultAccentTheme } from "@/core/theme/personaTheme";
import { BodyWrapper, FooterWrapper } from "@/shared/components/layout";
import { ArthanaButton } from "@/shared/components/ui";
import type { BudgetingPersonaId } from "../../domain/quizConfig";
import { PERSONA_REVEAL_CONFIG, resolveBudgetingPersonaId } from "../../domain/quizRevealConfig";
import { QuizMethodPickerSheet } from "../components/QuizMethodPickerSheet";
import { usePersonaStore } from "../usePersonaStore";
import { QuizRevealView } from "../components/QuizRevealView";
import type { QuizRevealMetricItem } from "../components/QuizRevealMetricCards";

export function QuizRevealScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const { persona } = useLocalSearchParams<{ persona?: string }>();

  const recommendedPersonaId = resolveBudgetingPersonaId(persona);
  const [selectedPersonaId, setSelectedPersonaId] =
    useState<BudgetingPersonaId>(recommendedPersonaId);
  const [previewPersonaId, setPreviewPersonaId] = useState<BudgetingPersonaId | null>(null);
  const [isMethodPickerOpen, setIsMethodPickerOpen] = useState(false);

  const displayedPersonaId = previewPersonaId ?? selectedPersonaId;

  useEffect(() => {
    applyPersonaAccentTheme(displayedPersonaId);
  }, [displayedPersonaId]);

  const config = PERSONA_REVEAL_CONFIG[displayedPersonaId];

  const metrics: QuizRevealMetricItem[] = useMemo(
    () =>
      config.metricKeys.map((metricKey, index) => ({
        id: metricKey,
        value: t(`quiz.reveal.personas.${displayedPersonaId}.metrics.${metricKey}.value`),
        label: t(`quiz.reveal.personas.${displayedPersonaId}.metrics.${metricKey}.label`),
        highlighted: index === 0,
      })),
    [config.metricKeys, displayedPersonaId, t]
  );

  const handleChooseAnotherMethod = () => {
    setIsMethodPickerOpen(true);
  };

  const handleContinueBudgetSetup = () => {
    usePersonaStore.getState().setPersonaId(selectedPersonaId);
    router.push({
      pathname: "/income-setup",
      params: { persona: selectedPersonaId },
    });
  };

  const handleRetakeQuiz = () => {
    resetDefaultAccentTheme();
    router.replace("/quiz");
  };

  return (
    <>
      <BodyWrapper
        scrollable
        footer={
          <FooterWrapper direction="row" alignOnTablet="end" contentClassName="tablet:max-w-120">
            <ArthanaButton
              variant="secondary"
              size="md"
              className="w-auto px-5"
              accessibilityLabel={t("quiz.reveal.cta_secondary_a11y")}
              onPress={handleChooseAnotherMethod}
            >
              {t("quiz.reveal.cta_secondary")}
            </ArthanaButton>

            <ArthanaButton
              variant="primary"
              size="md"
              className="flex-1"
              accessibilityLabel={t("quiz.reveal.cta_primary_a11y")}
              onPress={handleContinueBudgetSetup}
            >
              {t("quiz.reveal.cta_primary")}
            </ArthanaButton>
          </FooterWrapper>
        }
      >
        <QuizRevealView
          personaId={displayedPersonaId}
          chipLabel={t("quiz.reveal.chip")}
          personaName={t(`quiz.reveal.personas.${displayedPersonaId}.name`)}
          subtitle={t(`quiz.reveal.personas.${displayedPersonaId}.subtitle`)}
          metrics={metrics}
        />
      </BodyWrapper>

      <QuizMethodPickerSheet
        isOpen={isMethodPickerOpen}
        onOpenChange={setIsMethodPickerOpen}
        selectedPersonaId={selectedPersonaId}
        recommendedPersonaId={recommendedPersonaId}
        onPreviewChange={setPreviewPersonaId}
        onApply={setSelectedPersonaId}
        onRetakeQuiz={handleRetakeQuiz}
      />
    </>
  );
}
