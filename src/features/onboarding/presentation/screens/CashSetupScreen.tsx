import { InitialBudgetSetupGate } from "../components/InitialBudgetSetupGate";
import React from "react";
import { Text, View } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { useTranslation } from "react-i18next";
import { useThemeColor } from "heroui-native/hooks";
import { Description } from "heroui-native/description";
import { Label } from "heroui-native/label";
import { TextField } from "heroui-native/text-field";
import { AppBarWrapper, BodyWrapper } from "@/shared/components/layout";
import {
  ArthanaCatMascot,
  ArthanaChip,
  ArthanaCurrencyField,
  ArthanaGroupedCard,
  ArthanaHeadline,
  ArthanaIcon,
  ArthanaIconBox,
  Chip,
} from "@/shared/components/ui";
import { useResponsive } from "@/shared/hooks/useResponsive";
import type { BudgetingPersonaId } from "@/shared/types/budgeting-persona";
import { PERSONA_BUDGET_BUCKETS } from "@/features/budget/domain/autoBudgetConfig";
import { BudgetSetupFooter } from "../components/BudgetSetupFooter";
import { useSetupAmountKeypad } from "../hooks/useSetupAmountKeypad";
import { BUDGET_CATEGORY_ICONS } from "../utils/budget-category-icons";
import { useBudgetSetupSubmission } from "../hooks/useBudgetSetupSubmission";

export function CashSetupScreen() {
  return (
    <InitialBudgetSetupGate allowCommittedSession>
      {(personaId, profileId) => <CashSetupContent personaId={personaId} profileId={profileId} />}
    </InitialBudgetSetupGate>
  );
}

function CashSetupContent({
  personaId,
  profileId,
}: {
  personaId: BudgetingPersonaId;
  profileId: string;
}) {
  const { t } = useTranslation();
  const { isTabletLayout } = useResponsive();
  const accentColor = useThemeColor("accent");
  const { income, allocation } = useLocalSearchParams<{
    income?: string;
    allocation?: string;
  }>();
  const { amount: cashBalance, field, keypad } = useSetupAmountKeypad();
  const { saving, handleBack, handleSave } = useBudgetSetupSubmission({
    profileId,
    methodId: personaId,
    income,
    allocation,
    cash: cashBalance,
  });
  const balanceLabel = t("budget.cash_setup.balance_label");
  const currencyPrefix = t("budget.income.currency_prefix");

  return (
    <BodyWrapper
      scrollable
      withScrollShadow
      header={
        <AppBarWrapper
          backAccessibilityLabel={t("budget.cash_setup.back")}
          onBackPress={handleBack}
        />
      }
      footer={
        <BudgetSetupFooter
          isDisabled={cashBalance === null || saving}
          onPress={() => void handleSave()}
          label={t("budget.cash_setup.create")}
          keypad={keypad}
        />
      }
    >
      <View className="mx-auto w-full max-w-260 grow gap-5 pb-4 pt-3 tablet:flex-row tablet:items-center tablet:gap-14 tablet:py-6">
        <View className="gap-4 tablet:w-[40%] tablet:items-center tablet:gap-6">
          <View className="relative items-center justify-center py-2">
            <View
              pointerEvents="none"
              className="absolute h-48 w-48 rounded-full bg-accent-soft tablet:h-56 tablet:w-56"
            />
            <ArthanaCatMascot
              personaId={personaId}
              pose="pose_24_pindah_kantong"
              size={isTabletLayout ? 220 : 188}
            />
          </View>
          <ArthanaHeadline
            accessibilityRole="header"
            className="mb-0 text-[26px] leading-8 tablet:text-center tablet:text-[32px] tablet:leading-9.5"
          >
            {t("budget.cash_setup.title")}
          </ArthanaHeadline>
        </View>
        <View className="gap-3 tablet:flex-1">
          <ArthanaGroupedCard>
            <View className="p-4 tablet:p-6">
              <View className="flex-row items-center gap-3.5 pb-2">
                <ArthanaIconBox name="wallet" tone="accent" />
                <View className="flex-1 gap-1">
                  <Text className="text-lg font-semibold text-foreground">
                    {t("budget.cash_setup.name")}
                  </Text>
                  <Text className="text-sm leading-5 text-muted">
                    {t("budget.cash_setup.description")}
                  </Text>
                </View>
              </View>
              <View className="mt-2 flex-row flex-wrap gap-2">
                {PERSONA_BUDGET_BUCKETS[personaId].map(({ key }) => (
                  <ArthanaChip key={key} variant="soft" size="md" className="max-w-full gap-1.5">
                    <ArthanaIcon
                      name={BUDGET_CATEGORY_ICONS[personaId][key]}
                      size={15}
                      color={accentColor}
                    />
                    <Chip.Label className="shrink font-medium">
                      {t(`budget.preview.buckets.${personaId}.${key}`)}
                    </Chip.Label>
                  </ArthanaChip>
                ))}
              </View>
              <TextField className="mt-4 gap-2 border-t border-border pt-4">
                <Label>{balanceLabel}</Label>
                <ArthanaCurrencyField
                  amount={cashBalance}
                  keypad={field}
                  prefix={currencyPrefix}
                  accessibilityLabel={balanceLabel}
                />
                <Description>{t("budget.cash_setup.balance_hint")}</Description>
              </TextField>
            </View>
          </ArthanaGroupedCard>
          <ArthanaGroupedCard>
            <View className="flex-row items-center gap-3.5 p-4 tablet:p-6">
              <ArthanaIconBox name="bolt" />
              <Text className="flex-1 text-sm leading-5 text-muted">
                {t("budget.cash_setup.more_pockets")}
              </Text>
            </View>
          </ArthanaGroupedCard>
        </View>
      </View>
    </BodyWrapper>
  );
}
