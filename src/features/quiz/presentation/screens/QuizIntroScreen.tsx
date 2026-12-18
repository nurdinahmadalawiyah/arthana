import React, { useMemo } from "react";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import {
  AppBarWrapper,
  BodyWrapper,
  FooterWrapper,
  HeroSplitLayout,
} from "@/shared/components/layout";
import { ArthanaButton, ArthanaMascotIllustration } from "@/shared/components/ui";
import { useSessionStore } from "@/features/auth/presentation/store/session-store";
import { pauseOnboarding } from "@/features/auth/presentation/controllers/session-controller";
import { useResponsive } from "@/shared/hooks/useResponsive";
import { QuizIntroHighlights, type QuizHighlightItem } from "../components/QuizIntroHighlights";

export function QuizIntroScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const onboarded = useSessionStore((state) => state.session.profile?.onboarded);
  const handleBack = () => {
    if (!onboarded) {
      void pauseOnboarding().catch(() => undefined);
    } else if (router.canGoBack()) router.back();
    else router.replace("/(tabs)/dashboard");
  };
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
