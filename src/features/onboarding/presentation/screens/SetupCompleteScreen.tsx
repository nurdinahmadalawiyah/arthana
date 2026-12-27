import { ArthanaMascotHalo } from "@/shared/components/ui/ArthanaMascotHalo";
import React, { useCallback, useRef } from "react";
import { BackHandler, View } from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { useProfilePersona } from "@/shared/hooks/useProfilePersona";
import { BodyWrapper, FooterWrapper } from "@/shared/components/layout";
import {
  ArthanaButton,
  ArthanaCatMascot,
  ArthanaHeadline,
  ArthanaSubtitle,
} from "@/shared/components/ui";
import { useResponsive } from "@/shared/hooks/useResponsive";

export function SetupCompleteScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const personaId = useProfilePersona();
  const { isTabletLayout } = useResponsive();
  const leaving = useRef(false);

  const handleDashboard = useCallback(() => {
    if (leaving.current) return;
    leaving.current = true;
    // Remove onboarding history before opening the workspace.
    if (router.canDismiss()) router.dismissAll();
    router.replace("/(tabs)/dashboard");
  }, [router]);

  useFocusEffect(
    useCallback(() => {
      leaving.current = false;
      const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
        handleDashboard();
        return true;
      });
      return () => subscription.remove();
    }, [handleDashboard])
  );

  return (
    <BodyWrapper
      scrollable
      withScrollShadow
      footer={
        <FooterWrapper contentClassName="tablet:max-w-80">
          <ArthanaButton
            variant="primary"
            size="md"
            accessibilityLabel={t("budget.setup_complete.cta_dashboard_a11y")}
            onPress={handleDashboard}
          >
            {t("budget.setup_complete.cta_dashboard")}
          </ArthanaButton>
        </FooterWrapper>
      }
    >
      <View className="grow items-center justify-center gap-6 py-8 tablet:gap-8">
        <ArthanaMascotHalo
          className="items-center justify-center"
          haloClassName="tablet:h-56 tablet:w-56"
        >
          <ArthanaCatMascot
            personaId={personaId}
            pose="pose_10_beres"
            size={isTabletLayout ? 248 : 216}
          />
        </ArthanaMascotHalo>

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
