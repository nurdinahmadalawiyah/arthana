import { ArthanaSplitLayout } from "@/shared/components/layout/ArthanaSplitLayout";
import { ArthanaMascotHalo } from "@/shared/components/ui/ArthanaMascotHalo";
import { arthanaTypography } from "@/shared/components/ui/ArthanaTypography";
import { InitialBudgetSetupGate } from "../components/InitialBudgetSetupGate";
import { useThemeColor } from "heroui-native/hooks";
import React, { useState } from "react";
import { Text, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import type { BudgetingPersonaId } from "@/shared/types/budgeting-persona";
import { AppBarWrapper, BodyWrapper } from "@/shared/components/layout";
import {
  ArthanaButton,
  ArthanaCatMascot,
  ArthanaHeadline,
  ArthanaGroupedCard,
  ArthanaIcon,
  ArthanaIconButton,
  ArthanaListRow,
  ArthanaSectionHeader,
  ArthanaSubtitle,
} from "@/shared/components/ui";
import { useResponsive } from "@/shared/hooks/useResponsive";
import {
  BUCKET_STEP_PERCENT,
  calculateBucketAmount,
  calculateBucketPercent,
  getDefaultBucketAmounts,
  isBudgetEditablePersona,
  PERSONA_BUDGET_BUCKETS,
} from "@/features/budget/domain/autoBudgetConfig";
import { formatRupiahDisplay, formatRupiahInput } from "@/core/utils/currency";
import { parseRupiahParam } from "../utils/budget-setup-params";
import {
  AutoBudgetBucketCard,
  type AutoBudgetBucketItem,
} from "@/features/budget/presentation/components/AutoBudgetBucketCard";
import { BudgetSetupFooter } from "@/features/budget/presentation/components/BudgetSetupFooter";
import { BUDGET_CATEGORY_ICONS } from "../utils/budget-category-icons";

export function BudgetPreviewScreen() {
  return (
    <InitialBudgetSetupGate>
      {(personaId) => <BudgetPreviewContent personaId={personaId} />}
    </InitialBudgetSetupGate>
  );
}

function BudgetPreviewContent({ personaId }: { personaId: BudgetingPersonaId }) {
  const router = useRouter();
  const { t } = useTranslation();
  const foregroundColor = useThemeColor("foreground");
  const { isTabletLayout } = useResponsive();
  const { income } = useLocalSearchParams<{
    income?: string;
  }>();

  const parsedIncome = parseRupiahParam(income);
  const incomeAmount = Number.isSafeInteger(parsedIncome) && parsedIncome > 0 ? parsedIncome : 0;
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
  const isAllocationValid = incomeAmount > 0 && remainingAmount === 0;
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
        icon: BUDGET_CATEGORY_ICONS[personaId][template.key],
        percent,
        amount,
      };
    }
  );

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/income-setup");
    }
  };

  const handleApplyBudget = () => {
    if (!isAllocationValid) return;
    router.push({
      pathname: "/cash-setup",
      params: {
        income: String(incomeAmount),
        allocation: customAmounts.join(","),
      },
    });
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
    <View className="gap-4 tablet:items-center">
      <View className="gap-1 tablet:items-center">
        <ArthanaHeadline
          accessibilityRole="header"
          className="mb-0 text-[26px] leading-8 tablet:text-center tablet:text-[32px] tablet:leading-9.5"
        >
          {t("budget.preview.title")}
        </ArthanaHeadline>
        <ArthanaSubtitle className="pr-0 text-sm leading-5 tablet:text-center tablet:text-sm tablet:leading-5">
          {t("budget.preview.method_subtitle", { method: methodName })}
        </ArthanaSubtitle>
      </View>
      <ArthanaListRow className="w-full gap-3 px-0 py-0 tablet:max-w-80">
        <View className="min-w-0 flex-1 gap-1">
          <ArthanaSectionHeader title={t("budget.preview.income_label")} />
          <Text
            className={`${arthanaTypography.metricValue} tabular-nums`}
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.6}
          >
            {formatRupiahDisplay(incomeAmount, currencyPrefix)}
          </Text>
        </View>
        <ArthanaIconButton
          variant="surface"
          size="lg"
          icon="edit"
          iconSize={18}
          accessibilityLabel={t("budget.preview.cta_edit")}
          onPress={handleBack}
        />
      </ArthanaListRow>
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
              variant="tertiary"
              size="sm"
              className="w-auto max-w-full"
              accessibilityLabel={t("budget.preview.reset_split")}
              onPress={() => setCustomAmounts(defaultAmounts)}
            >
              <ArthanaIcon name="refresh" size={15} color={foregroundColor} />
              <ArthanaButton.Label className="font-semibold">
                {t("budget.preview.reset_split")}
              </ArthanaButton.Label>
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
        <BudgetSetupFooter
          isDisabled={!isAllocationValid}
          accessibilityLabel={t("budget.preview.cta_apply_a11y")}
          onPress={handleApplyBudget}
          label={t("budget.preview.cta_apply")}
        />
      }
    >
      {isTabletLayout ? (
        <ArthanaSplitLayout variant="setup">
          <ArthanaSplitLayout.Primary className="w-[42%] gap-6">
            <ArthanaMascotHalo className="relative items-center justify-center">
              <ArthanaCatMascot personaId={personaId} pose="pose_17_bagi_budget" size={188} />
            </ArthanaMascotHalo>
            {summaryHeader}
          </ArthanaSplitLayout.Primary>
          <ArthanaSplitLayout.Secondary className="flex-1">
            {bucketList}
          </ArthanaSplitLayout.Secondary>
        </ArthanaSplitLayout>
      ) : (
        <View className="flex-1 gap-5 py-2">
          {summaryHeader}
          {bucketList}
        </View>
      )}
    </BodyWrapper>
  );
}
