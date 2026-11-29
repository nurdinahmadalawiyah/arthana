import React, { useEffect, useMemo, useState } from "react";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import {
  applyPersonaAccentTheme,
  resetDefaultAccentTheme,
} from "@/core/theme/personaTheme";
import { BodyWrapper, FooterWrapper } from "@/shared/components/layout";
import { ArthanaButton } from "@/shared/components/ui";
import type { BudgetingPersonaId } from "../../domain/quizConfig";
import {
  PERSONA_REVEAL_CONFIG,
  resolveBudgetingPersonaId,
} from "../../domain/quizRevealConfig";
import { QuizMethodPickerSheet } from "../components/QuizMethodPickerSheet";
import { QuizRevealView } from "../components/QuizRevealView";
import type { QuizRevealMetricItem } from "../components/QuizRevealMetricCards";

export function QuizRevealScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const { persona } = useLocalSearchParams<{ persona?: string }>();

  const recommendedPersonaId = resolveBudgetingPersonaId(persona);
  const [selectedPersonaId, setSelectedPersonaId] =
    useState<BudgetingPersonaId>(recommendedPersonaId);
  const [isMethodPickerOpen, setIsMethodPickerOpen] = useState(false);

  useEffect(() => {
    applyPersonaAccentTheme(selectedPersonaId);
  }, [selectedPersonaId]);

  const config = PERSONA_REVEAL_CONFIG[selectedPersonaId];

  const metrics: QuizRevealMetricItem[] = useMemo(
    () =>
      config.metricKeys.map((metricKey, index) => ({
        id: metricKey,
        value: t(`quiz.reveal.personas.${selectedPersonaId}.metrics.${metricKey}.value`),
        label: t(`quiz.reveal.personas.${selectedPersonaId}.metrics.${metricKey}.label`),
        highlighted: index === 0,
      })),
    [config.metricKeys, selectedPersonaId, t]
  );

  const handleChooseAnotherMethod = () => {
    setIsMethodPickerOpen(true);
  };

  const handleContinueBudgetSetup = () => {
    // TODO: Navigasi ke halaman income setup / auto-budget preview
    router.replace("/(tabs)/dashboard");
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
          <FooterWrapper direction="row" alignOnTablet="end">
            <ArthanaButton
              variant="secondary"
              size="md"
              className="w-auto bg-surface px-5"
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
          personaId={selectedPersonaId}
          chipLabel={t("quiz.reveal.chip")}
          personaName={t(`quiz.reveal.personas.${selectedPersonaId}.name`)}
          subtitle={t(`quiz.reveal.personas.${selectedPersonaId}.subtitle`)}
          metrics={metrics}
        />
      </BodyWrapper>

      <QuizMethodPickerSheet
        isOpen={isMethodPickerOpen}
        onOpenChange={setIsMethodPickerOpen}
        selectedPersonaId={selectedPersonaId}
        recommendedPersonaId={recommendedPersonaId}
        onApply={setSelectedPersonaId}
        onRetakeQuiz={handleRetakeQuiz}
      />
    </>
  );
}
