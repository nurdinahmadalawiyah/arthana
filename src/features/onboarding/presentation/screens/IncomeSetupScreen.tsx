import { InitialBudgetSetupGate } from "../components/InitialBudgetSetupGate";
import React from "react";
import { Text, View } from "react-native";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import type { BudgetingPersonaId } from "@/shared/types/budgeting-persona";
import { AppBarWrapper, BodyWrapper } from "@/shared/components/layout";
import { ArthanaCatMascot } from "@/shared/components/ui";
import { useResponsive } from "@/shared/hooks/useResponsive";
import { IncomeSetupCard } from "../components/IncomeSetupCard";
import { BudgetSetupFooter } from "../components/BudgetSetupFooter";
import { useSetupAmountKeypad } from "../hooks/useSetupAmountKeypad";

export function IncomeSetupScreen() {
  return (
    <InitialBudgetSetupGate>
      {(personaId) => <IncomeSetupContent personaId={personaId} />}
    </InitialBudgetSetupGate>
  );
}

function IncomeSetupContent({ personaId }: { personaId: BudgetingPersonaId }) {
  const router = useRouter();
  const { t } = useTranslation();
  const { isTabletLayout } = useResponsive();
  const { amount: incomeAmount, selectAmount, field, keypad } = useSetupAmountKeypad();
  const canContinue = incomeAmount !== null && incomeAmount > 0;

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/reveal");
    }
  };

  const handlePreviewBudget = () => {
    if (!canContinue) return;

    router.push({
      pathname: "/budget-preview",
      params: {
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
        <BudgetSetupFooter
          isDisabled={!canContinue}
          accessibilityLabel={t("budget.income.cta_preview")}
          onPress={handlePreviewBudget}
          label={t("budget.income.cta_preview")}
          keypad={keypad}
        />
      }
    >
      {isTabletLayout ? (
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
          </View>

          <View className="flex-1">
            <IncomeSetupCard amount={incomeAmount} onSelectPreset={selectAmount} keypad={field} />
          </View>
        </View>
      ) : (
        <View className="grow gap-6 pb-4 pt-3">
          <View className="grow items-center justify-center py-2">
            <View pointerEvents="none" className="absolute h-48 w-48 rounded-full bg-accent-soft" />
            <ArthanaCatMascot personaId={personaId} pose="pose_21_uang_masuk" size={188} />
          </View>
          <View className="gap-4">
            <Text className="text-[26px] font-extrabold leading-8 tracking-tight text-foreground">
              {t("budget.income.title")}
            </Text>
            <IncomeSetupCard amount={incomeAmount} onSelectPreset={selectAmount} keypad={field} />
          </View>
        </View>
      )}
    </BodyWrapper>
  );
}
