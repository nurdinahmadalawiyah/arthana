import { usePersonaStore } from "@/features/quiz/presentation/usePersonaStore";
import React, { useMemo } from "react";
import { Text, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { AppBarWrapper, BodyWrapper, FooterWrapper } from "@/shared/components/layout";
import { ArthanaButton } from "@/shared/components/ui";
import { PERSONA_CONFIRM_ITEMS, resolveBudgetingPersonaId } from "../../domain/quizRevealConfig";
import {
  QuizProfileConfirmCard,
  type ProfileConfirmItem,
} from "../components/QuizProfileConfirmCard";

export function ProfileConfirmScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const { persona } = useLocalSearchParams<{ persona?: string }>();

  const personaId = resolveBudgetingPersonaId(persona);
  const itemConfigs = PERSONA_CONFIRM_ITEMS[personaId];

  const items: ProfileConfirmItem[] = useMemo(
    () =>
      itemConfigs.map((cfg) => ({
        id: cfg.key,
        title: t(`quiz.confirm.personas.${personaId}.items.${cfg.key}.title`),
        value: t(`quiz.confirm.personas.${personaId}.items.${cfg.key}.value`),
        description: t(`quiz.confirm.personas.${personaId}.items.${cfg.key}.desc`),
        tone: cfg.tone,
        barPercent: cfg.barPercent,
      })),
    [itemConfigs, personaId, t]
  );

  const handleChangeProfile = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace({
        pathname: "/reveal",
        params: { persona: personaId },
      });
    }
  };

  const handleContinue = () => {
    usePersonaStore.getState().setPersonaId(personaId);
    router.push({
      pathname: "/income-setup",
      params: { persona: personaId },
    });
  };

  return (
    <BodyWrapper
      scrollable
      withScrollShadow
      header={
        <AppBarWrapper
          backAccessibilityLabel={t("quiz.confirm.cta_change_a11y")}
          onBackPress={handleChangeProfile}
        />
      }
      footer={
        <FooterWrapper alignOnTablet="center" contentClassName="md:max-w-235 md:items-end">
          <ArthanaButton
            variant="primary"
            size="md"
            className="md:w-80"
            accessibilityLabel={t("quiz.confirm.cta_continue_a11y")}
            onPress={handleContinue}
          >
            {t("quiz.confirm.cta_continue")}
          </ArthanaButton>
        </FooterWrapper>
      }
    >
      <View className="flex-1 justify-start py-2 md:justify-center md:py-6">
        <View className="mb-4 w-full md:mb-7 md:max-w-235 md:self-center">
          <Text className="mb-1.5 text-[26px] font-extrabold leading-8 tracking-tight text-foreground md:mb-2 md:text-[32px] md:leading-9.5">
            {t("quiz.confirm.title")}
          </Text>
          <Text className="text-[14px] leading-5 text-muted md:text-[15px]">
            {t("quiz.confirm.subtitle")}
          </Text>
        </View>

        <QuizProfileConfirmCard
          personaId={personaId}
          personaName={t(`quiz.reveal.personas.${personaId}.name`)}
          methodLabel={t(`quiz.confirm.personas.${personaId}.method_label`)}
          sectionLabel={t(`quiz.confirm.personas.${personaId}.section_label`)}
          items={items}
          note={t(`quiz.confirm.personas.${personaId}.note`)}
        />
      </View>
    </BodyWrapper>
  );
}
