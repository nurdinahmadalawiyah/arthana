import React, { useState } from "react";
import { Text, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useThemeColor } from "heroui-native/hooks";
import { Surface } from "heroui-native/surface";
import { useTranslation } from "react-i18next";
import { resolveBudgetingPersonaId } from "@/features/quiz/domain/quizRevealConfig";
import { AppBarWrapper, BodyWrapper, FooterWrapper } from "@/shared/components/layout";
import { ArthanaButton } from "@/shared/components/ui";
import { useResponsive } from "@/shared/hooks/useResponsive";
import {
  BUCKET_STEP_PERCENT,
  calculateBucketAmount,
  calculateBucketPercent,
  isBudgetEditablePersona,
  PERSONA_BUDGET_BUCKETS,
  resolveIncomeAmountParam,
} from "../../domain/autoBudgetConfig";
import { DEFAULT_INCOME_AMOUNT, formatRupiahInput } from "../../domain/incomeSetupConfig";
import {
  AutoBudgetBucketCard,
  type AutoBudgetBucketItem,
} from "../components/AutoBudgetBucketCard";

export function BudgetPreviewScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const { isTablet } = useResponsive();
  const { persona, income } = useLocalSearchParams<{
    persona?: string;
    income?: string;
  }>();

  const personaId = resolveBudgetingPersonaId(persona);
  const incomeAmount = resolveIncomeAmountParam(income, DEFAULT_INCOME_AMOUNT);
  const formattedIncome = formatRupiahInput(incomeAmount);
  const personaName = t(`quiz.reveal.personas.${personaId}.name`);
  const currencyPrefix = t("budget.preview.currency_prefix");
  const isEditable = isBudgetEditablePersona(personaId);
  const [accentColor, dangerColor] = useThemeColor(["accent", "danger"]);

  const defaultAmounts = PERSONA_BUDGET_BUCKETS[personaId].map((b) =>
    calculateBucketAmount(incomeAmount, b.percent)
  );
  const [customAmounts, setCustomAmounts] = useState<number[]>(defaultAmounts);
  const [fundingSources, setFundingSources] = useState<string[]>(() =>
    PERSONA_BUDGET_BUCKETS[personaId].map(() => "")
  );
  const [prevKey, setPrevKey] = useState(`${personaId}:${incomeAmount}`);

  const currentKey = `${personaId}:${incomeAmount}`;
  if (currentKey !== prevKey) {
    setPrevKey(currentKey);
    setCustomAmounts(defaultAmounts);
    setFundingSources(PERSONA_BUDGET_BUCKETS[personaId].map(() => ""));
  }

  const totalAllocated = customAmounts.reduce((sum, val) => sum + val, 0);
  const remainingAmount = incomeAmount - totalAllocated;
  const isAllocationValid = isEditable ? remainingAmount === 0 : true;
  const isModified = customAmounts.some((val, idx) => val !== defaultAmounts[idx]);

  const handleAdjustPercent = (index: number, delta: number) => {
    setCustomAmounts((prev) =>
      prev.map((val, idx) => {
        if (idx !== index) {
          return val;
        }
        const currentPercent = calculateBucketPercent(val, incomeAmount);
        const nextPercent = Math.min(100, Math.max(0, currentPercent + delta));
        return calculateBucketAmount(incomeAmount, nextPercent);
      })
    );
  };

  const handleAmountChange = (index: number, nextAmount: number) => {
    setCustomAmounts((prev) => prev.map((val, idx) => (idx === index ? nextAmount : val)));
  };

  const handleFundingSourceChange = (index: number, nextSource: string) => {
    setFundingSources((prev) => prev.map((val, idx) => (idx === index ? nextSource : val)));
  };

  const buckets: AutoBudgetBucketItem[] = PERSONA_BUDGET_BUCKETS[personaId].map(
    (template, index) => {
      const amount = isEditable
        ? customAmounts[index]
        : calculateBucketAmount(incomeAmount, template.percent);
      const percent = isEditable
        ? calculateBucketPercent(amount, incomeAmount)
        : template.percent;

      return {
        id: template.key,
        label: t(`budget.preview.buckets.${personaId}.${template.key}`),
        percent,
        amount,
        fundingSource: fundingSources[index] ?? "",
        tone: template.tone,
        isPrimaryHighlight: template.isPrimaryHighlight,
      };
    }
  );

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace({
        pathname: "/income-setup",
        params: { persona: personaId },
      });
    }
  };

  const handleApplyBudget = () => {
    // TODO: Simpan kantong budget ke SQLite/store lalu masuk ke Dashboard
    router.replace("/(tabs)/dashboard");
  };

  const remainingLabel =
    remainingAmount === 0
      ? t("budget.preview.remaining_zero")
      : remainingAmount > 0
        ? t("budget.preview.remaining_positive", {
            amount: formatRupiahInput(remainingAmount),
          })
        : t("budget.preview.remaining_negative", {
            amount: formatRupiahInput(Math.abs(remainingAmount)),
          });

  const summaryHeader = (
    <View className="w-full">
      <Text className="mb-2 text-[12px] font-bold uppercase tracking-widest text-accent">
        {t("budget.preview.eyebrow", { persona: personaName })}
      </Text>

      <Text className="mb-2 text-[28px] font-extrabold leading-9 tracking-tight text-foreground md:text-[34px] md:leading-10">
        {t("budget.preview.title")}
      </Text>

      <Text className="mb-5 text-[14px] leading-5 text-muted md:mb-6 md:text-[15px] md:leading-5.5">
        {t("budget.preview.subtitle")}
      </Text>

      <Surface
        variant="default"
        className="flex-row items-center justify-between rounded-2xl border border-border bg-surface px-4 py-3.5"
      >
        <Text className="text-[13px] font-medium text-muted">
          {t("budget.preview.income_label")}
        </Text>
        <Text className="text-[16px] font-extrabold tracking-tight text-foreground">
          {currencyPrefix} {formattedIncome}
        </Text>
      </Surface>

      {isEditable && (
        <View className="mt-3 flex-row items-center justify-between gap-2 px-1">
          <View className="flex-1 flex-row items-center gap-1.5">
            <Ionicons
              name={isAllocationValid ? "checkmark-circle" : "alert-circle"}
              size={15}
              color={isAllocationValid ? accentColor : dangerColor}
            />
            <Text
              numberOfLines={1}
              className={`flex-1 text-[12px] font-semibold leading-4 ${
                isAllocationValid ? "text-accent" : "text-danger"
              }`}
            >
              {remainingLabel}
            </Text>
          </View>

          {isModified && (
            <ArthanaButton
              variant="ghost"
              size="sm"
              className="h-7 min-h-0 w-auto shrink-0 px-2 py-0"
              onPress={() => setCustomAmounts(defaultAmounts)}
            >
              {t("budget.preview.reset_split")}
            </ArthanaButton>
          )}
        </View>
      )}
    </View>
  );

  const bucketList = (
    <View className="w-full gap-3">
      {buckets.map((bucket, index) => (
        <AutoBudgetBucketCard
          key={bucket.id}
          item={bucket}
          currencyPrefix={currencyPrefix}
          index={index}
          editable={isEditable}
          onDecrement={() => handleAdjustPercent(index, -BUCKET_STEP_PERCENT)}
          onIncrement={() => handleAdjustPercent(index, BUCKET_STEP_PERCENT)}
          onAmountChange={(nextAmount) => handleAmountChange(index, nextAmount)}
          onFundingSourceChange={(nextSource) =>
            handleFundingSourceChange(index, nextSource)
          }
        />
      ))}
    </View>
  );

  return (
    <BodyWrapper
      scrollable
      withScrollShadow
      header={
        <AppBarWrapper
          backAccessibilityLabel={t("budget.preview.back_a11y")}
          onBackPress={handleBack}
        />
      }
      footer={
        <FooterWrapper
          direction="row"
          alignOnTablet="center"
          contentClassName="md:max-w-260 md:justify-end"
        >
          <ArthanaButton
            variant="secondary"
            size="md"
            className="w-auto px-5"
            accessibilityLabel={t("budget.preview.cta_edit_a11y")}
            onPress={handleBack}
          >
            {t("budget.preview.cta_edit")}
          </ArthanaButton>

          <ArthanaButton
            variant="primary"
            size="md"
            className="flex-1 md:flex-none md:w-64"
            isDisabled={!isAllocationValid}
            accessibilityLabel={t("budget.preview.cta_apply_a11y")}
            onPress={handleApplyBudget}
          >
            {t("budget.preview.cta_apply")}
          </ArthanaButton>
        </FooterWrapper>
      }
    >
      {isTablet ? (
        <View className="w-full max-w-260 flex-1 flex-row items-center justify-between gap-14 self-center py-6">
          <View className="w-[42%]">{summaryHeader}</View>
          <View className="flex-1">{bucketList}</View>
        </View>
      ) : (
        <View className="flex-1 gap-4 py-2">
          {summaryHeader}
          {bucketList}
        </View>
      )}
    </BodyWrapper>
  );
}
