import React, { useCallback } from "react";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { applyPersonaAccentTheme } from "@/core/theme/personaTheme";
import { BodyWrapper } from "@/shared/components/layout";
import { QuizProfileLoadingView } from "../components/QuizProfileLoadingView";
import { useProfileCraftingProgress } from "../hooks/useProfileCraftingProgress";
import { QUIZ_QUESTIONS } from "../../domain/quizConfig";
import { DEFAULT_REVEAL_PERSONA } from "../../domain/quizRevealConfig";

export function QuizLoadingScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const { bottom } = useSafeAreaInsets();
  const totalSteps = QUIZ_QUESTIONS.length;
  const contentOpacity = useSharedValue(1);

  const runProfileEvaluation = useCallback(async () => {
    // TODO: Panggil evaluateQuiz(answers) untuk menghitung Financial Profile Badge[cite: 5, 6]
  }, []);

  const navigateToReveal = useCallback(() => {
    router.replace({
      pathname: "/reveal",
      params: { persona: DEFAULT_REVEAL_PERSONA },
    });
  }, [router]);

  const handleFinished = useCallback(() => {
    applyPersonaAccentTheme(DEFAULT_REVEAL_PERSONA);
    contentOpacity.set(
      withTiming(
        0,
        {
          duration: 240,
          easing: Easing.out(Easing.cubic),
        },
        (finished) => {
          if (finished) {
            scheduleOnRN(navigateToReveal);
          }
        }
      )
    );
  }, [contentOpacity, navigateToReveal]);

  const { progress } = useProfileCraftingProgress({
    minDurationMs: 3200,
    task: runProfileEvaluation,
    onComplete: handleFinished,
  });

  const animatedContainerStyle = useAnimatedStyle(() => ({
    opacity: contentOpacity.get(),
  }));

  return (
    <BodyWrapper scrollable>
      <Animated.View className="grow" style={[animatedContainerStyle, { paddingBottom: bottom }]}>
        <QuizProfileLoadingView
          completedBadgeText={t("quiz.loading.completed_badge", { total: totalSteps })}
          headline={t("quiz.loading.headline")}
          subtitle={t("quiz.loading.subtitle")}
          stages={[
            t("quiz.loading.stages.analyzing"),
            t("quiz.loading.stages.matching"),
            t("quiz.loading.stages.crafting"),
          ]}
          progress={progress}
        />
      </Animated.View>
    </BodyWrapper>
  );
}
