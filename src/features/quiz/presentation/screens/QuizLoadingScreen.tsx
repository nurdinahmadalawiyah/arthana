import React, { useCallback } from "react";
import { View } from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { applyPersonaAccentTheme } from "@/core/theme/personaTheme";
import { BodyWrapper } from "@/shared/components/layout";
import { QuizProfileLoadingView } from "../components/QuizProfileLoadingView";
import { DEFAULT_REVEAL_PERSONA } from "../../domain/quizRevealConfig";

const RESULT_TRANSITION_DELAY_MS = 1200;

export function QuizLoadingScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const { bottom } = useSafeAreaInsets();

  useFocusEffect(
    useCallback(() => {
      const timeout = setTimeout(() => {
        applyPersonaAccentTheme(DEFAULT_REVEAL_PERSONA);
        router.replace({
          pathname: "/reveal",
          params: { persona: DEFAULT_REVEAL_PERSONA },
        });
      }, RESULT_TRANSITION_DELAY_MS);

      return () => clearTimeout(timeout);
    }, [router])
  );

  return (
    <BodyWrapper scrollable>
      <View className="grow" style={{ paddingBottom: bottom }}>
        <QuizProfileLoadingView
          headline={t("quiz.loading.headline")}
          subtitle={t("quiz.loading.subtitle")}
        />
      </View>
    </BodyWrapper>
  );
}
