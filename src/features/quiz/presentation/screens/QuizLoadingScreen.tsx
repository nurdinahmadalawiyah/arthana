import { useCallback } from "react";
import { BackHandler, View } from "react-native";
import { Redirect, useFocusEffect, useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BodyWrapper } from "@/shared/components/layout";
import { QuizProfileLoadingView } from "../components/QuizProfileLoadingView";
import { getActiveQuizAttempt } from "../controllers/quiz-controller";
import { useActiveQuizAttempt } from "../hooks/useActiveQuizAttempt";

const RESULT_TRANSITION_DELAY_MS = 1200;

export function QuizLoadingScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const { bottom } = useSafeAreaInsets();
  const attempt = useActiveQuizAttempt();

  useFocusEffect(
    useCallback(() => {
      if (!attempt?.result) return;

      const timeout = setTimeout(() => {
        if (getActiveQuizAttempt() === attempt) router.replace("/reveal");
      }, RESULT_TRANSITION_DELAY_MS);
      const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
        clearTimeout(timeout);
        router.dismissTo("/quiz-intro");
        return true;
      });
      return () => {
        clearTimeout(timeout);
        subscription.remove();
      };
    }, [attempt, router])
  );

  if (!attempt?.result) return <Redirect href="/quiz-intro" />;

  return (
    <BodyWrapper scrollable withScrollShadow>
      <View className="grow" style={{ paddingBottom: bottom }}>
        <QuizProfileLoadingView
          headline={t("quiz.loading.headline")}
          subtitle={t("quiz.loading.subtitle")}
        />
      </View>
    </BodyWrapper>
  );
}
