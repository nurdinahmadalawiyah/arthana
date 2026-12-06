import { useThemeColor } from "heroui-native/hooks";
import { InputGroup } from "heroui-native/input-group";
import { Label } from "heroui-native/label";
import { TextField } from "heroui-native/text-field";
import React, { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { resolveBudgetingPersonaId } from "@/features/quiz/domain/quizRevealConfig";
import { AppBarWrapper, BodyWrapper, FooterWrapper } from "@/shared/components/layout";
import {
  ArthanaButton,
  ArthanaCatMascot,
  ArthanaGroupedCard,
  ArthanaIcon,
  ArthanaSectionHeader,
} from "@/shared/components/ui";
import { useResponsive } from "@/shared/hooks/useResponsive";
import {
  BUCKET_STEP_PERCENT,
  calculateBucketAmount,
  calculateBucketPercent,
  getDefaultBucketAmounts,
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
  const foregroundColor = useThemeColor("foreground");
  const { isTablet } = useResponsive();
  const { persona, income } = useLocalSearchParams<{
    persona?: string;
    income?: string;
  }>();

  const personaId = resolveBudgetingPersonaId(persona);
  const incomeAmount = resolveIncomeAmountParam(income, DEFAULT_INCOME_AMOUNT);
  const formattedIncome = formatRupiahInput(incomeAmount);
  const methodName = t(`quiz.reveal.method_picker.methods.${personaId}.title`);
  const currencyPrefix = t("budget.preview.currency_prefix");
  const isEditable = isBudgetEditablePersona(personaId);
  const defaultAmounts = getDefaultBucketAmounts(personaId, incomeAmount);
  const [customAmounts, setCustomAmounts] = useState<number[]>(defaultAmounts);
  const [prevKey, setPrevKey] = useState(`${personaId}:${incomeAmount}`);

  const currentKey = `${personaId}:${incomeAmount}`;
  if (currentKey !== prevKey) {
    setPrevKey(currentKey);
    setCustomAmounts(defaultAmounts);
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

  const buckets: AutoBudgetBucketItem[] = PERSONA_BUDGET_BUCKETS[personaId].map(
    (template, index) => {
      const amount = customAmounts[index];
      const percent = isEditable ? calculateBucketPercent(amount, incomeAmount) : template.percent;

      return {
        id: template.key,
        label: t(`budget.preview.buckets.${personaId}.${template.key}`),
        percent,
        amount,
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
    router.push({ pathname: "/cash-setup", params: { persona: personaId } });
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
    <View className="gap-2 md:items-center">
      <Text className="text-[26px] font-bold tracking-tight text-foreground md:text-center md:text-[32px]">
        {t("budget.preview.title")}
      </Text>
      <Text className="text-base text-muted md:text-center">{methodName}</Text>
      <TextField className="mt-4 w-full gap-2 md:max-w-80">
        <Label>{t("budget.preview.income_label")}</Label>
        <InputGroup>
          <InputGroup.Prefix isDecorative>
            <Text className="text-sm font-semibold text-muted">{currencyPrefix}</Text>
          </InputGroup.Prefix>
          <InputGroup.Input
            value={formattedIncome}
            readOnly
            accessibilityLabel={t("budget.preview.income_label")}
            className="text-lg font-bold text-foreground"
          />
          <InputGroup.Suffix>
            <Pressable
              accessibilityRole="button"
              className="h-11 w-11 items-center justify-center active:opacity-60"
              accessibilityLabel={t("budget.preview.cta_edit")}
              onPress={handleBack}
            >
              <ArthanaIcon name="edit" size={18} color={foregroundColor} />
            </Pressable>
          </InputGroup.Suffix>
        </InputGroup>
      </TextField>
    </View>
  );

  const bucketList = (
    <View className="gap-3">
      <ArthanaSectionHeader title={t("budget.preview.limits")} />
      <ArthanaGroupedCard>
        {buckets.map((bucket, index) => (
          <React.Fragment key={bucket.id}>
            {index > 0 && <ArthanaGroupedCard.Divider />}
            <AutoBudgetBucketCard
              item={bucket}
              currencyPrefix={currencyPrefix}
              editable={isEditable}
              onDecrement={() => handleAdjustPercent(index, -BUCKET_STEP_PERCENT)}
              onIncrement={() => handleAdjustPercent(index, BUCKET_STEP_PERCENT)}
              onAmountChange={(nextAmount) => handleAmountChange(index, nextAmount)}
            />
          </React.Fragment>
        ))}
        {isEditable && isModified && (
          <View className="flex-row flex-wrap items-center justify-between gap-2 px-4 pb-4">
            <Text
              accessibilityLiveRegion="polite"
              className={isAllocationValid ? "text-sm text-muted" : "text-sm text-danger"}
            >
              {remainingLabel}
            </Text>
            <ArthanaButton
              variant="ghost"
              size="sm"
              onPress={() => setCustomAmounts(defaultAmounts)}
            >
              {t("budget.preview.reset_split")}
            </ArthanaButton>
          </View>
        )}
      </ArthanaGroupedCard>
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
        <FooterWrapper alignOnTablet="center" contentClassName="md:max-w-260 md:items-end">
          <ArthanaButton
            variant="primary"
            size="md"
            className="md:w-80"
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
          <View className="w-[42%] gap-6">
            <View className="relative items-center justify-center">
              <View
                pointerEvents="none"
                className="absolute h-48 w-48 rounded-full bg-accent-soft"
              />
              <ArthanaCatMascot personaId={personaId} pose="pose_17_bagi_budget" size={188} />
            </View>
            {summaryHeader}
          </View>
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
