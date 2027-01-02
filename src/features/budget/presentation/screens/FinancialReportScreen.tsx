import { Fragment, useMemo, useState } from "react";
import { ScrollView, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { useThemeColor } from "heroui-native/hooks";
import { useTranslation } from "react-i18next";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { formatRupiahDisplay } from "@/core/utils/currency";
import { useFinanceStore } from "@/features/finance/presentation";
import { useAllPockets } from "@/features/pockets/presentation/hooks/useAllPockets";
import { toLocalCalendarDate } from "@/core/utils/date";
import type { ExpenseCategory } from "@/features/transactions/domain/transactionConfig";
import { usePreviewTransactions } from "@/features/transactions/presentation/hooks/usePreviewTransactions";
import { AppBarWrapper, BodyWrapper } from "@/shared/components/layout";
import {
  ArthanaGroupedCard,
  ArthanaIcon,
  ArthanaSectionHeader,
  ArthanaTab,
  ArthanaIconButton,
  ArthanaInlineFeedback,
  ArthanaLinkButton,
  ArthanaSpinner,
  ArthanaScrollShadow,
} from "@/shared/components/ui";
import { useResponsive } from "@/shared/hooks/useResponsive";
import { getFinancialReport, getReportMonths, isReportMonth } from "../../domain/financial-report";
import { ReportCategorySheet } from "../components/ReportCategorySheet";
import { ReportCashflowChart } from "../components/ReportCashflowChart";
import { ReportExportSheet } from "../components/ReportExportSheet";
import { ReportPeriodPicker } from "../components/ReportPeriodPicker";
import { ReportPocketBalances } from "../components/ReportPocketBalances";
import { ReportPriorityCard } from "../components/ReportPriorityCard";
import { ReportSummaryCard } from "../components/ReportSummaryCard";
import { useBudgetPeriodMethod } from "../hooks/useBudgetPeriodMethod";
import { getBudgetBucketLabelKey } from "../utils/budget-bucket-label";

type ReportTab = "cashflow" | "balances";

export function FinancialReportScreen({ initialMonth }: { initialMonth?: string }) {
  const router = useRouter();
  const foreground = useThemeColor("foreground");
  const warning = useThemeColor("warning");
  const accent = useThemeColor("accent");
  const { t, i18n } = useTranslation();
  const insets = useSafeAreaInsets();
  const { width, height, isTabletLayout } = useResponsive();
  const language = i18n.resolvedLanguage ?? "id";
  const today = toLocalCalendarDate();
  const currentMonth = today.slice(0, 7);
  const [month, setMonth] = useState(isReportMonth(initialMonth) ? initialMonth : currentMonth);
  const [tab, setTab] = useState<ReportTab>("cashflow");
  const [showExport, setShowExport] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<ExpenseCategory | null>(null);
  const hasTabletSpace = width >= 768 && height >= 600;
  const cashflowOverview = tab === "cashflow";
  const sideBySide = isTabletLayout || (cashflowOverview && hasTabletSpace);
  const containerClass = hasTabletSpace ? "max-w-5xl px-8" : "max-w-2xl px-5";
  const columnClass = sideBySide ? "w-0 min-w-0 flex-1" : "w-full";
  const transactions = usePreviewTransactions(language);
  const periods = useFinanceStore((state) => state.budgetPeriods);
  const ready = useFinanceStore((state) => state.isHydrated);
  const pockets = useAllPockets();
  const {
    budget,
    priorities,
    allocationSource,
    impulsiveCount,
    impulsiveAmount,
    budgetedExpense,
    unbudgetedExpense,
  } = useMemo(
    () => getFinancialReport(transactions, periods, month, currentMonth),
    [transactions, periods, month, currentMonth]
  );
  const budgetMethod = useBudgetPeriodMethod(
    allocationSource === "selected" ? month : currentMonth
  );
  const getCategoryLabel = (id: ExpenseCategory) => t(getBudgetBucketLabelKey(budgetMethod, id));
  const months = useMemo(
    () => getReportMonths(transactions, periods, currentMonth, month),
    [transactions, periods, currentMonth, month]
  );
  const historicalNote =
    allocationSource === "current"
      ? t("financial_report.current_allocations")
      : allocationSource === "unavailable"
        ? t("financial_report.budget_unavailable")
        : undefined;

  function goBack() {
    if (router.canGoBack()) router.back();
    else router.replace("/(tabs)/dashboard");
  }

  const header = (
    <>
      <AppBarWrapper
        title={t("financial_report.title")}
        onBackPress={goBack}
        backAccessibilityLabel={t("financial_report.back")}
        rightElement={
          <ArthanaIconButton
            icon="download"
            size="sm"
            accessibilityLabel={t("financial_report.export.open")}
            disabled={!ready}
            onPress={() => setShowExport(true)}
            hitSlop={6}
          />
        }
        className="px-5 tablet:px-8"
      />
      <View
        className={`mx-auto w-full pb-1 pt-2 ${containerClass} ${hasTabletSpace ? "items-start" : ""}`}
      >
        <ArthanaTab<ReportTab>
          value={tab}
          onValueChange={setTab}
          preferredTabWidth={hasTabletSpace ? undefined : "fill"}
          accessibilityLabel={t("financial_report.title")}
          triggerClassName="min-h-9"
          items={[
            { value: "cashflow", label: t("financial_report.cashflow") },
            { value: "balances", label: t("financial_report.balances") },
          ]}
        />
      </View>
    </>
  );

  const impulsiveCard = (
    <ReportSummaryCard
      title={t("dashboard.category_detail.impulsive_tx")}
      icon={
        impulsiveCount > 0 ? (
          <ArthanaIcon name="alertCircle" size={18} color={warning} />
        ) : undefined
      }
      rows={[]}
      total={{
        label:
          impulsiveCount > 0
            ? t("dashboard.category_detail.impulsive_count", { count: impulsiveCount })
            : t("dashboard.category_detail.impulsive_safe"),
        amount: impulsiveAmount,
      }}
    />
  );

  let primary;
  let secondary;
  if (tab === "cashflow") {
    primary = (
      <View className="gap-4">
        <View className="gap-3">
          <ArthanaSectionHeader title={t("financial_report.categories")} />
          <ArthanaGroupedCard>
            {priorities.map((category, index) => (
              <Fragment key={category.id}>
                {index > 0 && <ArthanaGroupedCard.Divider />}
                <ReportPriorityCard
                  category={category}
                  categoryLabel={getCategoryLabel(category.id)}
                  onPress={() => {
                    if (month === currentMonth) {
                      router.push({ pathname: "/category/[id]", params: { id: category.id } });
                    } else {
                      setSelectedCategory(category.id);
                    }
                  }}
                />
              </Fragment>
            ))}
          </ArthanaGroupedCard>
          {historicalNote && <Text className="text-xs text-muted">{historicalNote}</Text>}
        </View>
        {sideBySide && impulsiveCard}
      </View>
    );
    secondary = (
      <View className="gap-4">
        <ReportCashflowChart key={month} transactions={transactions} month={month} today={today} />
        <ReportSummaryCard
          title={t("financial_report.cashflow_summary")}
          icon={<ArthanaIcon name="wallet" size={18} color={foreground} />}
          rows={[
            {
              label: t("transactions.summary.income"),
              amount: budget.totalIncome,
              prefix: "+",
              amountClassName: "text-accent",
              icon: <ArthanaIcon name="incomeArrow" size={16} color={accent} />,
            },
            {
              label: t("transactions.summary.expense"),
              amount: budget.totalExpense,
              prefix: "-",
              amountClassName: "text-warning",
              icon: <ArthanaIcon name="expenseArrow" size={16} color={warning} />,
            },
          ]}
          total={{
            label: t("financial_report.net_cashflow"),
            amount: budget.totalIncome - budget.totalExpense,
          }}
          note={
            unbudgetedExpense > 0
              ? t("financial_report.unbudgeted_expense", {
                  amount: formatRupiahDisplay(unbudgetedExpense),
                })
              : undefined
          }
        />
        {!sideBySide && impulsiveCard}
      </View>
    );
  } else {
    primary = (
      <ReportPocketBalances {...pockets}>
        <ReportSummaryCard
          title={t("financial_report.budget_summary")}
          icon={<ArthanaIcon name="wallet" size={18} color={foreground} />}
          rows={[
            {
              label: t("financial_report.total_budget"),
              amount: budget.totalAllocated,
              amountClassName: "text-accent",
              icon: <ArthanaIcon name="incomeArrow" size={16} color={accent} />,
            },
            {
              label: t("financial_report.actual"),
              amount: budgetedExpense,
              prefix: "-",
              amountClassName: "text-warning",
              icon: <ArthanaIcon name="expenseArrow" size={16} color={warning} />,
            },
          ]}
          total={{ label: t("financial_report.remaining"), amount: budget.remainingSpending }}
          note={
            [
              budget.budgetBalance < 0
                ? t("financial_report.over_total", {
                    amount: formatRupiahDisplay(-budget.budgetBalance),
                  })
                : undefined,
              historicalNote,
            ]
              .filter(Boolean)
              .join(" ") || undefined
          }
        />
      </ReportPocketBalances>
    );
  }

  return (
    <BodyWrapper noPadding header={header}>
      {!ready ? (
        <View className="flex-1 items-center justify-center">
          <ArthanaSpinner size="lg" />
        </View>
      ) : (
        <ArthanaScrollShadow className="flex-1" size={36}>
          <ScrollView
            key={tab}
            className="flex-1"
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{ paddingBottom: Math.max(insets.bottom, 24) }}
          >
            <View className={`mx-auto w-full gap-4 pt-4 ${containerClass}`}>
              <ReportPeriodPicker month={month} months={months} onChange={setMonth} />
              {pockets.hasLoadError && (
                <ArthanaInlineFeedback
                  variant="error"
                  action={
                    <ArthanaLinkButton onPress={pockets.retry}>
                      {t("dashboard.pocket_list.retry")}
                    </ArthanaLinkButton>
                  }
                >
                  {t("financial_report.load_error")}
                </ArthanaInlineFeedback>
              )}
              <View className={`w-full gap-5 ${sideBySide ? "flex-row items-start" : ""}`}>
                <View className={columnClass}>{primary}</View>
                {secondary && <View className={columnClass}>{secondary}</View>}
              </View>
            </View>
          </ScrollView>
        </ArthanaScrollShadow>
      )}
      {ready && selectedCategory && (
        <ReportCategorySheet
          categoryId={selectedCategory}
          categoryLabel={getCategoryLabel(selectedCategory)}
          month={month}
          transactions={transactions}
          onDismissed={() => setSelectedCategory(null)}
        />
      )}
      {ready && showExport && (
        <ReportExportSheet
          month={month}
          budget={budget}
          transactions={transactions}
          historicalNote={historicalNote}
          onDismissed={() => setShowExport(false)}
        />
      )}
    </BodyWrapper>
  );
}
