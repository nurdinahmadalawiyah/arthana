import React, { useCallback, useMemo } from "react";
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
import { useSessionStore } from "@/features/auth/presentation/store/session-store";
import { useResponsive } from "@/shared/hooks/useResponsive";
import { QuizIntroHighlights, type QuizHighlightItem } from "../components/QuizIntroHighlights";

export function QuizIntroScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const onboarded = useSessionStore((state) => state.local.profile?.onboarded);
  const handleBack = useCallback(() => {
    if (!onboarded) {
      router.replace("/welcome");
    } else if (router.canGoBack()) router.back();
    else router.replace("/(tabs)/dashboard");
  }, [onboarded, router]);
  useFocusEffect(
    useCallback(() => {
      if (onboarded) return;
      const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
        handleBack();
        return true;
      });
      return () => subscription.remove();
    }, [handleBack, onboarded])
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
        text: t("quiz.intro.highlights.autobudget"),
      },
    ],
    [t]
  );

  const actions = (
    <ArthanaButton
      variant="primary"
      size="md"
      accessibilityLabel={t("quiz.intro.cta_a11y")}
      onPress={() => router.push("/quiz")}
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
