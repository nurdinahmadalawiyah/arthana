import React, { useCallback, useMemo, useRef } from "react";
import { BackHandler } from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import {
  AppBarWrapper,
  BodyWrapper,
  FooterWrapper,
  HeroSplitLayout,
} from "@/shared/components/layout";
import { ArthanaButton, ArthanaMascotIllustration } from "@/shared/components/ui";
import { useSessionProfile } from "@/features/auth/presentation/services/profile-session";
import { useResponsive } from "@/shared/hooks/useResponsive";
import { startQuiz } from "../controllers/quiz-controller";
import { useQuizErrorToast } from "../hooks/useQuizErrorToast";
import { discardQuizAttempt } from "../services/quiz-preview-theme";
import { QuizIntroHighlights, type QuizHighlightItem } from "../components/QuizIntroHighlights";

export function QuizIntroScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const onboarded = useSessionProfile()?.onboarded;
  const showError = useQuizErrorToast();
  const transitioning = useRef(false);
  const handleBack = useCallback(() => {
    if (transitioning.current) return;
    transitioning.current = true;
    discardQuizAttempt();
    if (!onboarded) {
      router.replace("/welcome");
    } else if (router.canGoBack()) router.back();
    else router.replace("/(tabs)/dashboard");
  }, [onboarded, router]);
  useFocusEffect(
    useCallback(() => {
      transitioning.current = false;
      discardQuizAttempt();
      const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
        handleBack();
        return true;
      });
      return () => subscription.remove();
    }, [handleBack])
  );
  const { isTabletLayout } = useResponsive();
  const mascotIllustration = {
    pose: "pose_03_mikir_dulu",
    tipIcon: "gold",
    tips: t("quiz.intro.mascot_tips", { returnObjects: true }) as string[],
    accessibilityLabel: t("quiz.intro.mascot_a11y"),
    compactMobile: true,
  } as const;

  const highlights: QuizHighlightItem[] = useMemo(
    () => [
      {
        icon: "clock",
        text: t("quiz.intro.highlights.duration"),
      },
      {
        icon: "badge",
        text: t("quiz.intro.highlights.persona"),
      },
      {
        icon: "pieChart",
        text: t(onboarded ? "quiz.intro.highlights.retake" : "quiz.intro.highlights.autobudget"),
      },
    ],
    [onboarded, t]
  );

  const handleStart = () => {
    if (transitioning.current) return;
    try {
      startQuiz();
      transitioning.current = true;
      router.push("/quiz");
    } catch (error) {
      transitioning.current = false;
      showError(error, "start");
    }
  };

  const actions = (
    <ArthanaButton
      variant="primary"
      size="md"
      accessibilityLabel={t("quiz.intro.cta_a11y")}
      onPress={handleStart}
    >
      {t("quiz.intro.cta_start")}
    </ArthanaButton>
  );

  return (
    <BodyWrapper noPadding={isTabletLayout} scrollable={!isTabletLayout}>
      {!isTabletLayout && (
        <AppBarWrapper
          backAccessibilityLabel={t("quiz.intro.back_a11y")}
          onBackPress={handleBack}
        />
      )}

      <HeroSplitLayout
        showLogo={false}
        eyebrow={t("quiz.intro.badge")}
        headline={t("quiz.intro.headline")}
        subtitle={t("quiz.intro.subtitle")}
        extraContent={<QuizIntroHighlights items={highlights} />}
        fullBleedIllustration
        tabletHeader={
          <AppBarWrapper
            backAccessibilityLabel={t("quiz.intro.back_a11y")}
            onBackPress={handleBack}
          />
        }
        tabletActions={actions}
        illustration={
          <ArthanaMascotIllustration {...mascotIllustration} fullBleed={isTabletLayout} />
        }
        mobileIllustration={<ArthanaMascotIllustration {...mascotIllustration} frameless />}
      />

      {!isTabletLayout && <FooterWrapper>{actions}</FooterWrapper>}
    </BodyWrapper>
  );
}
