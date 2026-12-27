import { Redirect } from "expo-router";
import { useTranslation } from "react-i18next";
import { AppBarWrapper, BodyWrapper, FooterWrapper } from "@/shared/components/layout";
import { ArthanaButton } from "@/shared/components/ui";
import { QuizMethodPickerSheet } from "../components/QuizMethodPickerSheet";
import { QuizRevealView } from "../components/QuizRevealView";
import type { QuizRevealMetricItem } from "../components/QuizRevealMetricCards";
import { useActiveQuizAttempt } from "../hooks/useActiveQuizAttempt";
import { useQuizReveal } from "../hooks/useQuizReveal";
import type { CompletedQuizAttempt } from "../store/quiz-store";

const REVEAL_METRIC_KEYS = ["m1", "m2", "m3"] as const;

export function QuizRevealScreen() {
  const attempt = useActiveQuizAttempt();
  if (!attempt) return <Redirect href="/quiz-intro" />;
  if (!attempt.result) return <Redirect href="/quiz" />;

  return <QuizResultContent attempt={attempt} />;
}

function QuizResultContent({ attempt }: { attempt: CompletedQuizAttempt }) {
  const {
    selectedPersonaId,
    result: { recommendedPersonaId },
  } = attempt;
  const isRetake = attempt.mode === "retake";
  const { t } = useTranslation();
  const {
    displayedPersonaId,
    saving,
    isMethodPickerOpen,
    handlePickerChange,
    handlePreview,
    handleApply,
    handleRetakeQuiz,
    handleContinue,
    handleBack,
  } = useQuizReveal(attempt);

  const isRecommendation = displayedPersonaId === recommendedPersonaId;
  const personaKey = `quiz.reveal.personas.${displayedPersonaId}`;
  const metrics: QuizRevealMetricItem[] = REVEAL_METRIC_KEYS.map((metricKey, index) => ({
    id: metricKey,
    value: t(`${personaKey}.metrics.${metricKey}.value`),
    label: t(`${personaKey}.metrics.${metricKey}.label`),
    highlighted: index === 0,
  }));

  return (
    <>
      <BodyWrapper
        scrollable
        withScrollShadow
        header={<AppBarWrapper backAccessibilityLabel={t("quiz.back")} onBackPress={handleBack} />}
        footer={
          <FooterWrapper direction="row" alignOnTablet="end" contentClassName="tablet:max-w-120">
            <ArthanaButton
              variant="secondary"
              size="md"
              className="w-auto px-5"
              accessibilityLabel={t("quiz.reveal.cta_secondary_a11y")}
              isDisabled={saving}
              onPress={() => handlePickerChange(true)}
            >
              {t("quiz.reveal.cta_secondary")}
            </ArthanaButton>

            <ArthanaButton
              variant="primary"
              size="md"
              className="flex-1"
              accessibilityLabel={t(
                isRetake ? "quiz.reveal.cta_retake_a11y" : "quiz.reveal.cta_primary_a11y"
              )}
              isLoading={saving}
              onPress={() => void handleContinue()}
            >
              {t("quiz.reveal.cta_primary")}
            </ArthanaButton>
          </FooterWrapper>
        }
      >
        <QuizRevealView
          personaId={displayedPersonaId}
          chipLabel={t(isRecommendation ? "quiz.reveal.chip" : "quiz.reveal.selected_chip")}
          personaName={t(`${personaKey}.name`)}
          subtitle={t(`${personaKey}.${isRecommendation ? "reason" : "subtitle"}`)}
          metrics={metrics}
        />
      </BodyWrapper>

      <QuizMethodPickerSheet
        isOpen={isMethodPickerOpen}
        isRetake={isRetake}
        onOpenChange={handlePickerChange}
        selectedPersonaId={selectedPersonaId}
        recommendedPersonaId={recommendedPersonaId}
        onPreviewChange={handlePreview}
        onApply={handleApply}
        onRetakeQuiz={handleRetakeQuiz}
      />
    </>
  );
}
