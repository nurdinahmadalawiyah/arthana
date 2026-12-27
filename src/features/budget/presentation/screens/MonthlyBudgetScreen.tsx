import { Fragment, useRef, useState } from "react";
import { Keyboard, Text, View } from "react-native";
import { useLocalSearchParams, usePreventRemove, useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { AppBarWrapper, BodyWrapper, ArthanaSplitLayout } from "@/shared/components/layout";
import {
  ArthanaCurrencyField,
  ArthanaFormField,
  ArthanaGroupedCard,
  ArthanaInlineFeedback,
} from "@/shared/components/ui";
import { useFinanceStore } from "@/features/finance/presentation";
import { useProfilePersona } from "@/shared/hooks/useProfilePersona";
import { useResponsive } from "@/shared/hooks/useResponsive";
import { formatRupiahInput } from "@/core/utils/currency";
import { currentBudgetMonth, formatCalendarDate } from "@/core/utils/date";
import {
  BUDGET_CATEGORY_CATALOG,
  BUDGET_CATEGORY_KEYS,
  type BudgetCategoryId,
} from "@/core/utils/budget-category-catalog";
import {
  getDefaultBucketAmounts,
  PERSONA_BUDGET_BUCKETS,
  calculateBucketPercent,
  BUCKET_STEP_PERCENT,
  calculateBucketAmount,
} from "../../domain/autoBudgetConfig";
import { getPreviousBudget, validMonthlyPlan } from "../../domain/usecases/monthly-plan";
import { AutoBudgetBucketCard } from "../components/AutoBudgetBucketCard";
import { BudgetSetupFooter } from "../components/BudgetSetupFooter";

export function MonthlyBudgetScreen() {
  const { category, amount: requestedAmount } = useLocalSearchParams<{
    category?: string;
    amount?: string;
  }>();
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const { isTabletLayout } = useResponsive();
  const [month] = useState(currentBudgetMonth);
  const periods = useFinanceStore((state) => state.budgetPeriods);
  const saveMonthlyBudget = useFinanceStore((state) => state.saveMonthlyBudget);
  const activePersona = useProfilePersona();
  const existing = periods[month];
  const previous = getPreviousBudget(periods, month);
  const [method] = useState(existing?.method ?? activePersona);
  const [income, setIncome] = useState(existing?.income ?? previous?.income ?? 0);
  const [allocations, setAllocations] = useState<Record<string, number>>(() => {
    const defaults = getDefaultBucketAmounts(method, income);
    const initial = {
      ...Object.fromEntries(
        PERSONA_BUDGET_BUCKETS[method].map(({ categoryId }, index) => [categoryId, defaults[index]])
      ),
      ...existing?.allocations,
    };
    const requested =
      typeof requestedAmount === "string" && /^\d+$/.test(requestedAmount)
        ? Number(requestedAmount)
        : NaN;
    if (
      category &&
      BUDGET_CATEGORY_KEYS.some((key) => key === category) &&
      Number.isSafeInteger(requested) &&
      requested >= 0
    )
      initial[category] = requested;
    return initial;
  });
  const [busy, setBusy] = useState(false);
  const saving = useRef(false);
  const disablePrevention = usePreventRemove(busy, () => {});
  const plan = { month, method, income, allocations };
  const isCurrentMonth = month === currentBudgetMonth();
  const valid = isCurrentMonth && validMonthlyPlan(plan);
  const remaining = income - Object.values(allocations).reduce((sum, amount) => sum + amount, 0);
  const prefix = t("dashboard.currency_prefix");
  const updateAllocation = (key: string, value: number) => {
    if (!saving.current) setAllocations((current) => ({ ...current, [key]: value }));
  };
  const save = async () => {
    if (!valid || month !== currentBudgetMonth() || saving.current) return;
    saving.current = true;
    setBusy(true);
    Keyboard.dismiss();
    try {
      if (await saveMonthlyBudget(plan)) {
        disablePrevention();
        if (router.canGoBack()) router.back();
        else router.replace("/settings");
      }
    } finally {
      saving.current = false;
      setBusy(false);
    }
  };
  const summary = (
    <View className="gap-4">
      <Text className="text-base text-muted">
        {formatCalendarDate(month, i18n.resolvedLanguage ?? "id", true)}
      </Text>
      <Text className="text-sm text-muted">{t("budget.monthly.description")}</Text>
      <ArthanaFormField label={t("budget.preview.income_label")}>
        <ArthanaCurrencyField
          amount={income || null}
          onAmountChange={(value) => {
            if (!saving.current) setIncome(value ?? 0);
          }}
          prefix={prefix}
          accessibilityLabel={t("budget.preview.income_label")}
        />
      </ArthanaFormField>
    </View>
  );
  const buckets = (
    <View className="gap-3">
      <ArthanaGroupedCard>
        {Object.entries(allocations).map(([key, amount], index) => {
          const catalog = BUDGET_CATEGORY_CATALOG[key as BudgetCategoryId];
          const percent = calculateBucketPercent(amount, income);
          return (
            <Fragment key={key}>
              {index > 0 && <ArthanaGroupedCard.Divider />}
              <AutoBudgetBucketCard
                item={{
                  id: key,
                  label: catalog ? t(catalog.titleKey) : key,
                  icon: catalog?.iconName ?? "wallet",
                  amount,
                  percent,
                }}
                currencyPrefix={prefix}
                editable={Boolean(catalog)}
                onAmountChange={(value) => updateAllocation(key, value)}
                onDecrement={() =>
                  updateAllocation(
                    key,
                    calculateBucketAmount(income, Math.max(0, percent - BUCKET_STEP_PERCENT))
                  )
                }
                onIncrement={() =>
                  updateAllocation(
                    key,
                    calculateBucketAmount(income, Math.min(100, percent + BUCKET_STEP_PERCENT))
                  )
                }
              />
            </Fragment>
          );
        })}
      </ArthanaGroupedCard>
      <ArthanaInlineFeedback variant={valid ? "info" : "error"}>
        {!isCurrentMonth
          ? t("budget.monthly.month_changed")
          : remaining === 0
            ? t("budget.preview.remaining_zero")
            : t(
                remaining > 0
                  ? "budget.preview.remaining_positive"
                  : "budget.preview.remaining_negative",
                { amount: formatRupiahInput(Math.abs(remaining)) }
              )}
      </ArthanaInlineFeedback>
    </View>
  );
  return (
    <BodyWrapper
      scrollable
      withScrollShadow
      header={<AppBarWrapper title={t("settings.items.monthly_budget")} />}
      footer={
        <BudgetSetupFooter
          label={t("budget.monthly.save")}
          isDisabled={!valid || busy}
          isLoading={busy}
          onPress={save}
        />
      }
    >
      {isTabletLayout ? (
        <ArthanaSplitLayout variant="setup">
          <ArthanaSplitLayout.Primary className="w-[42%] gap-6">
            {summary}
          </ArthanaSplitLayout.Primary>
          <ArthanaSplitLayout.Secondary className="flex-1">{buckets}</ArthanaSplitLayout.Secondary>
        </ArthanaSplitLayout>
      ) : (
        <View className="flex-1 gap-5 py-2">
          {summary}
          {buckets}
        </View>
      )}
    </BodyWrapper>
  );
}
