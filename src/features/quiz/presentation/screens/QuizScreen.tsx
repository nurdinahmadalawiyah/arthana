import { useCallback, useRef } from "react";
import { BackHandler, View } from "react-native";
import { Redirect, useFocusEffect, useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { AppBarWrapper, BodyWrapper, FooterWrapper } from "@/shared/components/layout";
import {
  ArthanaButton,
  ArthanaOptionList,
  type ArthanaOptionItem,
  ArthanaProgressBar,
  type ArthanaCatPose,
} from "@/shared/components/ui";
import { QuizSplitLayout } from "../components/QuizSplitLayout";
import {
  advanceQuiz,
  previousQuizQuestion,
  selectQuizAnswer,
} from "../controllers/quiz-controller";
import { useActiveQuizAttempt } from "../hooks/useActiveQuizAttempt";
import { useQuizErrorToast } from "../hooks/useQuizErrorToast";

const QUESTION_MASCOT_POSES: Readonly<Partial<Record<string, ArthanaCatPose>>> = {
  q1: "pose_02_catat_dulu",
  q2: "pose_22_jeda_dulu",
  q3: "pose_19_kejar_target",
  q4: "pose_18_rancang_budget",
  q5: "pose_03_mikir_dulu",
};

export function QuizScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const showError = useQuizErrorToast();
  const attempt = useActiveQuizAttempt();
  const leaving = useRef(false);
  const currentIndex = attempt?.currentIndex ?? 0;

  const handleBack = useCallback(() => {
    if (leaving.current) return;
    if (currentIndex > 0) {
      previousQuizQuestion(currentIndex);
    } else {
      leaving.current = true;
      router.dismissTo("/quiz-intro");
    }
  }, [currentIndex, router]);

  useFocusEffect(
    useCallback(() => {
      const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
        handleBack();
        return true;
      });
      return () => subscription.remove();
    }, [handleBack])
  );

  if (!attempt) return <Redirect href="/quiz-intro" />;
  if (attempt.result) return <Redirect href="/quiz-loading" />;
  const currentQuestion = attempt.config.questions[currentIndex];
  if (!currentQuestion) return <Redirect href="/quiz-intro" />;

  const totalSteps = attempt.config.questions.length;
  const currentStep = currentIndex + 1;
  const selectedOption = attempt.answers[currentQuestion.id] ?? "";
  const options: ArthanaOptionItem[] = currentQuestion.optionOrder.map((personaId) => ({
    id: personaId,
    title: t(`quiz.questions.${currentQuestion.id}.options.${personaId}.title`),
    description: t(`quiz.questions.${currentQuestion.id}.options.${personaId}.desc`),
  }));

  const handleSelectOption = (value: string) => {
    try {
      selectQuizAnswer(currentQuestion.id, value);
    } catch (error) {
      showError(error, "answer");
    }
  };

  const handleNext = () => {
    if (leaving.current) return;
    try {
      advanceQuiz(currentIndex);
    } catch (error) {
      showError(error, "answer");
    }
  };

  return (
    <BodyWrapper
      scrollable
      withScrollShadow
      header={
        <View className="gap-2">
          <AppBarWrapper
            fullWidth
            backAccessibilityLabel={t("quiz.back")}
            onBackPress={handleBack}
          />
          <ArthanaProgressBar currentStep={currentStep} totalSteps={totalSteps} />
        </View>
      }
      footer={
        <FooterWrapper alignOnTablet="end" contentClassName="tablet:max-w-135">
          <ArthanaButton
            variant="primary"
            size="md"
            isDisabled={!selectedOption}
            onPress={handleNext}
          >
            {currentStep === totalSteps ? t("quiz.finish") : t("quiz.next")}
          </ArthanaButton>
        </FooterWrapper>
      }
    >
      <QuizSplitLayout
        question={t(`quiz.questions.${currentQuestion.id}.question`)}
        subtitle={t(`quiz.questions.${currentQuestion.id}.subtitle`)}
        mascotPose={QUESTION_MASCOT_POSES[currentQuestion.id] ?? "pose_03_mikir_dulu"}
      >
        <ArthanaOptionList
          options={options}
          selectedValue={selectedOption}
          onValueChange={handleSelectOption}
        />
      </QuizSplitLayout>
    </BodyWrapper>
  );
}
