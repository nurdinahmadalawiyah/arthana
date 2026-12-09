import React from "react";
import { View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { resolveBudgetingPersonaId } from "@/features/quiz/domain/quizRevealConfig";
import { BodyWrapper, FooterWrapper } from "@/shared/components/layout";
import {
  ArthanaButton,
  ArthanaCatMascot,
  ArthanaHeadline,
  ArthanaSubtitle,
  Button,
} from "@/shared/components/ui";
import { useResponsive } from "@/shared/hooks/useResponsive";

export function SetupCompleteScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const { persona } = useLocalSearchParams<{ persona?: string }>();
  const personaId = resolveBudgetingPersonaId(persona);
  const { isTabletLayout } = useResponsive();

  return (
    <BodyWrapper
      scrollable
      footer={
        <FooterWrapper>
          <ArthanaButton
            className="h-auto min-h-14 py-3"
            onPress={() => router.dismissTo("/(tabs)/dashboard")}
          >
            <Button.Label className="shrink text-center font-semibold text-black">
              {t("budget.setup_complete.cta_dashboard")}
            </Button.Label>
          </ArthanaButton>
        </FooterWrapper>
      }
    >
      <View className="grow items-center justify-center gap-6 py-8 tablet:gap-8">
        <View className="items-center justify-center">
          <View
            pointerEvents="none"
            className="absolute h-48 w-48 rounded-full bg-accent-soft tablet:h-56 tablet:w-56"
          />
          <ArthanaCatMascot
            personaId={personaId}
            pose="pose_10_beres"
            size={isTabletLayout ? 248 : 216}
          />
        </View>

        <View className="w-full max-w-115 gap-3">
          <ArthanaHeadline
            accessibilityRole="header"
            className="mb-0 text-center text-[34px] leading-10 tablet:text-[42px] tablet:leading-12"
          >
            {t("budget.setup_complete.title")}
          </ArthanaHeadline>
          <ArthanaSubtitle className="pr-0 text-center text-foreground">
            {t("budget.setup_complete.description")}
          </ArthanaSubtitle>
        </View>
      </View>
    </BodyWrapper>
  );
}
