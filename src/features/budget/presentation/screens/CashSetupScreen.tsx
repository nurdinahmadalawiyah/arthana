import React, { useRef, useState } from "react";
import { Text, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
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
  useArthanaToast,
} from "@/shared/components/ui";
import { logException } from "@/core/logger/logger";
import { useResponsive } from "@/shared/hooks/useResponsive";
import { resolveBudgetingPersonaId } from "@/features/quiz/domain/quizRevealConfig";
import { PERSONA_BUDGET_BUCKETS } from "../../domain/autoBudgetConfig";
import { BudgetSetupFooter } from "../components/BudgetSetupFooter";
import { useSetupAmountKeypad } from "../hooks/useSetupAmountKeypad";
import { BUDGET_CATEGORY_ICONS } from "../budgetCategoryIcons";
import { budgetUseCases } from "@/core/di/finance";
import { validSetup } from "../../domain/usecases/budget-setup";
import { completeOnboardingSession } from "@/features/auth/presentation/controllers/session-controller";
import { useSessionStore } from "@/features/auth/presentation/store/session-store";

export function CashSetupScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const { show } = useArthanaToast();
  const { isTabletLayout } = useResponsive();
  const accentColor = useThemeColor("accent");
  const { persona, income, allocation } = useLocalSearchParams<{
    persona?: string;
    income?: string;
    allocation?: string;
  }>();
  const personaId = resolveBudgetingPersonaId(persona);
  const { amount: cashBalance, field, keypad } = useSetupAmountKeypad();
  const savingRef = useRef(false);
  const [saving, setSaving] = useState(false);
  const handleSave = async () => {
    if (savingRef.current || cashBalance === null) return;
    const incomeAmount = Number(income);
    const amounts = (allocation ?? "").split(",").map(Number);
    if (!validSetup(incomeAmount, amounts, cashBalance)) {
      show({ variant: "warning", title: t("login.setup_invalid") });
      return;
    }
    savingRef.current = true;
    setSaving(true);
    try {
      await budgetUseCases.saveInitialSetup(personaId, incomeAmount, amounts, cashBalance);
      await completeOnboardingSession();
      router.replace({ pathname: "/setup-complete", params: { persona: personaId } });
    } catch (error) {
      logException("[Budget] save-initial-setup", error);
      if (useSessionStore.getState().local.status !== "error") {
        show({ variant: "danger", title: t("login.setup_error") });
      }
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  };
  const balanceLabel = t("budget.cash_setup.balance_label");
  const currencyPrefix = t("budget.income.currency_prefix");

  return (
    <BodyWrapper
      scrollable
      withScrollShadow
      header={<AppBarWrapper backAccessibilityLabel={t("budget.cash_setup.back")} />}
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
