import React, { useState } from "react";
import { Text, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { resolveBudgetingPersonaId } from "@/features/quiz/domain/quizRevealConfig";
import { AppBarWrapper, BodyWrapper, FooterWrapper } from "@/shared/components/layout";
import { ArthanaButton, ArthanaCatMascot } from "@/shared/components/ui";
import { useResponsive } from "@/shared/hooks/useResponsive";
import { DEFAULT_INCOME_AMOUNT, getIncomePersonaNoteKey } from "../../domain/incomeSetupConfig";
import { IncomeSetupCard } from "../components/IncomeSetupCard";

export function IncomeSetupScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const { isTablet } = useResponsive();
  const { persona } = useLocalSearchParams<{ persona?: string }>();

  const personaId = resolveBudgetingPersonaId(persona);
  const [incomeAmount, setIncomeAmount] = useState<number>(DEFAULT_INCOME_AMOUNT);

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace({
        pathname: "/profile-confirm",
        params: { persona: personaId },
      });
    }
  };

  const handlePreviewBudget = () => {
    router.push({
      pathname: "/budget-preview",
      params: {
        persona: personaId,
        income: String(incomeAmount),
      },
    });
  };

  return (
    <BodyWrapper
      scrollable
      withScrollShadow
      header={
        <AppBarWrapper
          backAccessibilityLabel={t("budget.income.back_a11y")}
          onBackPress={handleBack}
        />
      }
      footer={
        <FooterWrapper alignOnTablet="center" contentClassName="md:max-w-260 md:items-end">
          <ArthanaButton
            variant="primary"
            size="md"
            className="md:w-80"
            isDisabled={incomeAmount <= 0}
            accessibilityLabel={t("budget.income.cta_preview_a11y")}
            onPress={handlePreviewBudget}
          >
            {t("budget.income.cta_preview")}
          </ArthanaButton>
        </FooterWrapper>
      }
    >
      {isTablet ? (
        <View className="w-full max-w-260 flex-1 flex-row items-center justify-between gap-14 self-center py-6">
          <View className="w-[40%] items-center">
            <View className="relative mb-6 items-center justify-center">
              <View
                pointerEvents="none"
                className="absolute h-56 w-56 rounded-full bg-accent-soft"
              />
              <ArthanaCatMascot personaId={personaId} pose="pose_21_uang_masuk" size={220} />
            </View>

            <Text className="mb-2 text-center text-[32px] font-extrabold leading-9.5 tracking-tight text-foreground">
              {t("budget.income.title")}
            </Text>
            <Text className="max-w-84 text-center text-[15px] leading-5.5 text-muted">
              {t("budget.income.subtitle")}
            </Text>
          </View>

          <View className="flex-1">
            <IncomeSetupCard
              personaId={personaId}
              amount={incomeAmount}
              onAmountChange={setIncomeAmount}
              personaNote={t(getIncomePersonaNoteKey(personaId))}
            />
          </View>
        </View>
      ) : (
        <View className="flex-1 justify-start py-2">
          <View className="mb-4 w-full">
            <Text className="mb-1.5 text-[26px] font-extrabold leading-8 tracking-tight text-foreground">
              {t("budget.income.title")}
            </Text>
            <Text className="text-[14px] leading-5 text-muted">{t("budget.income.subtitle")}</Text>
          </View>

          <IncomeSetupCard
            personaId={personaId}
            amount={incomeAmount}
            onAmountChange={setIncomeAmount}
            personaNote={t(getIncomePersonaNoteKey(personaId))}
          />
        </View>
      )}
    </BodyWrapper>
  );
}
