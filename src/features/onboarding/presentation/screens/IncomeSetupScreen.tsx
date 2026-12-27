import { ArthanaSplitLayout } from "@/shared/components/layout/ArthanaSplitLayout";
import { ArthanaMascotHalo } from "@/shared/components/ui/ArthanaMascotHalo";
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
import { BudgetSetupFooter } from "@/features/budget/presentation/components/BudgetSetupFooter";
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
        <ArthanaSplitLayout variant="setup">
          <ArthanaSplitLayout.Primary className="w-[40%] items-center">
            <ArthanaMascotHalo
              className="relative mb-6 items-center justify-center"
              haloClassName="h-56 w-56"
            >
              <ArthanaCatMascot personaId={personaId} pose="pose_21_uang_masuk" size={220} />
            </ArthanaMascotHalo>

            <Text className="mb-2 text-center text-[32px] font-extrabold leading-9.5 tracking-tight text-foreground">
              {t("budget.income.title")}
            </Text>
          </ArthanaSplitLayout.Primary>

          <ArthanaSplitLayout.Secondary className="flex-1">
            <IncomeSetupCard amount={incomeAmount} onSelectPreset={selectAmount} keypad={field} />
          </ArthanaSplitLayout.Secondary>
        </ArthanaSplitLayout>
      ) : (
        <View className="grow gap-6 pb-4 pt-3">
          <ArthanaMascotHalo className="grow items-center justify-center py-2">
            <ArthanaCatMascot personaId={personaId} pose="pose_21_uang_masuk" size={188} />
          </ArthanaMascotHalo>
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
