import { Fragment, useRef, useState } from "react";
import { Keyboard, Text, View } from "react-native";
import { useLocalSearchParams, usePreventRemove, useRouter } from "expo-router";
import { useThemeColor } from "heroui-native/hooks";
import { useTranslation } from "react-i18next";
import { AppBarWrapper, BodyWrapper, ArthanaSplitLayout } from "@/shared/components/layout";
import {
  ArthanaButton,
  ArthanaCurrencyField,
  ArthanaFormField,
  ArthanaGroupedCard,
  ArthanaIcon,
  ArthanaInlineFeedback,
  ArthanaSectionHeader,
  ArthanaSubtitle,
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
  PERSONA_BUDGET_BUCKETS,
  calculateBucketPercent,
  BUCKET_STEP_PERCENT,
  calculateBucketAmount,
} from "../../domain/autoBudgetConfig";
import {
  getDefaultMonthlyAllocations,
  getPreviousBudget,
  validMonthlyPlan,
} from "../../domain/usecases/monthly-plan";
import { AutoBudgetBucketCard } from "../components/AutoBudgetBucketCard";
import { BudgetSetupFooter } from "../components/BudgetSetupFooter";

export function MonthlyBudgetScreen() {
  const { category, amount: requestedAmount } = useLocalSearchParams<{
    category?: string;
    amount?: string;
  }>();
  const { t, i18n } = useTranslation();
  const foregroundColor = useThemeColor("foreground");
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
    const initial = {
      ...getDefaultMonthlyAllocations(method, income),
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
  const defaultAllocations = getDefaultMonthlyAllocations(method, income, allocations);
  const canReset =
    isCurrentMonth &&
    validMonthlyPlan({ ...plan, allocations: defaultAllocations }) &&
    Object.entries(defaultAllocations).some(([key, amount]) => allocations[key] !== amount);
  const methodName = t(`quiz.reveal.method_picker.methods.${method}.title`);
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
      <View className="gap-1">
        <Text className="text-base font-semibold text-foreground">
          {formatCalendarDate(month, i18n.resolvedLanguage ?? "id", true)}
        </Text>
        <ArthanaSubtitle className="pr-0 text-sm leading-5 tablet:text-sm tablet:leading-5">
          {t("budget.preview.method_subtitle", { method: methodName })}
        </ArthanaSubtitle>
      </View>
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
      <ArthanaSectionHeader title={t("budget.preview.limits")} />
      <ArthanaGroupedCard>
        {Object.entries(allocations).map(([key, amount], index) => {
          const catalog = Object.hasOwn(BUDGET_CATEGORY_CATALOG, key)
            ? BUDGET_CATEGORY_CATALOG[key as BudgetCategoryId]
            : undefined;
          const template = PERSONA_BUDGET_BUCKETS[method].find(
            ({ categoryId }) => categoryId === key
          );
          const percent = calculateBucketPercent(amount, income);
          return (
            <Fragment key={key}>
              {index > 0 && <ArthanaGroupedCard.Divider />}
              <AutoBudgetBucketCard
                item={{
                  id: key,
                  label: template
                    ? t(`budget.preview.buckets.${method}.${template.key}`)
                    : catalog
                      ? t(catalog.titleKey)
                      : key,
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
        {canReset && (
          <View className="items-start px-4 pb-4">
            <ArthanaButton
              variant="tertiary"
              size="sm"
              className="w-auto max-w-full"
              isDisabled={busy}
              accessibilityLabel={t("budget.preview.reset_split")}
              onPress={() => {
                if (saving.current || month !== currentBudgetMonth()) return;
                Keyboard.dismiss();
                setAllocations(defaultAllocations);
              }}
            >
              <ArthanaIcon name="refresh" size={15} color={foregroundColor} />
              <ArthanaButton.Label className="shrink font-semibold">
                {t("budget.preview.reset_split")}
              </ArthanaButton.Label>
            </ArthanaButton>
          </View>
        )}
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
