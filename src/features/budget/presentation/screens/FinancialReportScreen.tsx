import { useMemo, useState } from "react";
import { ScrollView, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { useThemeColor } from "heroui-native/hooks";
import { ScrollShadow } from "heroui-native/scroll-shadow";
import { useTranslation } from "react-i18next";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { formatRupiahDisplay } from "@/core/utils/currency";
import { usePocketPreviewStore } from "@/features/dashboard/presentation/store/pocketPreviewStore";
import {
  DEFAULT_TRANSACTION_FILTERS,
  type ExpenseCategory,
} from "@/features/transactions/domain/transactionConfig";
import { getLocalTransactionDate } from "@/features/transactions/domain/transactionEntry";
import { TransactionHistoryList } from "@/features/transactions/presentation/components/TransactionHistoryList";
import { usePreviewTransactions } from "@/features/transactions/presentation/hooks/usePreviewTransactions";
import { AppBarWrapper, BodyWrapper } from "@/shared/components/layout";
import {
  ArthanaIcon,
  ArthanaSectionHeader,
  ArthanaTab,
  Button,
  formatCalendarDate,
} from "@/shared/components/ui";
import { useResponsive } from "@/shared/hooks/useResponsive";
import { getCategoryPriorities, getMonthlyBudget } from "../../domain/monthlyBudget";
import { ReportCashflowChart } from "../components/ReportCashflowChart";
import { ReportExportSheet } from "../components/ReportExportSheet";
import { ReportPeriodPicker } from "../components/ReportPeriodPicker";
import { ReportPocketBalances } from "../components/ReportPocketBalances";
import { ReportPriorityCard } from "../components/ReportPriorityCard";
import { ReportSummaryCard } from "../components/ReportSummaryCard";

type ReportTab = "cashflow" | "balances";

export function FinancialReportScreen({
  initialMonth,
  categoryId,
}: {
  initialMonth?: string;
  categoryId?: ExpenseCategory;
}) {
  const router = useRouter();
  const foreground = useThemeColor("foreground");
  const { t, i18n } = useTranslation();
  const insets = useSafeAreaInsets();
  const { width, height, isTabletLayout } = useResponsive();
  const language = i18n.resolvedLanguage ?? "id";
  const today = getLocalTransactionDate(new Date());
  const currentMonth = today.slice(0, 7);
  const [month, setMonth] = useState(
    typeof initialMonth === "string" && /^\d{4}-(0[1-9]|1[0-2])$/.test(initialMonth)
      ? initialMonth
      : currentMonth
  );
  const [tab, setTab] = useState<ReportTab>("cashflow");
  const [showExport, setShowExport] = useState(false);
  const hasTabletSpace = width >= 768 && height >= 600;
  const cashflowOverview = !categoryId && tab === "cashflow";
  const sideBySide = isTabletLayout || (cashflowOverview && hasTabletSpace);
  const containerClass = hasTabletSpace ? "max-w-5xl px-8" : "max-w-2xl px-5";
  const columnClass = sideBySide ? "w-0 min-w-0 flex-1" : "w-full";
  const transactions = usePreviewTransactions(language);
  const allocations = usePocketPreviewStore((state) => state.categoryAllocations);
  const budget = useMemo(
    () => getMonthlyBudget(transactions, allocations, month),
    [transactions, allocations, month]
  );
  const priorities = getCategoryPriorities(budget);
  const detail = priorities.find((category) => category.id === categoryId);
  const months = useMemo(() => {
    const values = new Set([currentMonth, month]);
    for (const transaction of transactions) values.add(transaction.date.slice(0, 7));
    return [...values].sort();
  }, [transactions, currentMonth, month]);
  const historicalNote =
    month !== currentMonth ? t("financial_report.current_allocations") : undefined;
  const budgetedExpense = budget.totalAllocated - budget.budgetBalance;
  const unbudgetedExpense = budget.totalExpense - budgetedExpense;

  function goBack() {
    if (router.canGoBack()) router.back();
    else if (categoryId) router.replace({ pathname: "/financial-report", params: { month } });
    else router.replace("/(tabs)/dashboard");
  }

  const header = (
    <>
      <AppBarWrapper
        title={t(categoryId ? "financial_report.category_detail" : "financial_report.title")}
        onBackPress={goBack}
        backAccessibilityLabel={t("financial_report.back")}
        rightElement={
          !categoryId && (
            <Button
              isIconOnly
              size="sm"
              variant="secondary"
              className="h-9 w-9 rounded-full"
              accessibilityLabel={t("financial_report.export.open")}
              onPress={() => setShowExport(true)}
              hitSlop={6}
            >
              <ArthanaIcon name="download" size={18} color={foreground} />
            </Button>
          )
        }
        className="px-5 tablet:px-8"
      />
      {!categoryId && (
        <View className={`mx-auto w-full pb-1 pt-2 ${containerClass}`}>
          <ArthanaTab<ReportTab>
            value={tab}
            onValueChange={setTab}
            preferredTabWidth="fill"
            accessibilityLabel={t("financial_report.title")}
            triggerClassName="min-h-9"
            items={[
              { value: "cashflow", label: t("financial_report.cashflow") },
              { value: "balances", label: t("dashboard.total_balance_label") },
            ]}
          />
        </View>
      )}
    </>
  );

  let primary;
  let secondary;
  if (detail) {
    primary = (
      <ReportSummaryCard
        title={t(`transactions.filters.categories.${detail.id}`)}
        rows={[
          { label: t("financial_report.budget"), amount: detail.allocated },
          { label: t("financial_report.actual"), amount: detail.spent },
        ]}
        total={{
          label: t(
            detail.remaining < 0 ? "financial_report.over_limit" : "financial_report.remaining"
          ),
          amount: Math.abs(detail.remaining),
        }}
        note={historicalNote}
      />
    );
    secondary = (
      <View className="gap-3">
        <ArthanaSectionHeader title={t("financial_report.category_transactions")} />
        <TransactionHistoryList
          transactions={transactions}
          filter={{
            ...DEFAULT_TRANSACTION_FILTERS,
            type: "expense",
            period: { kind: "month", month },
            categoryIds: [detail.id],
          }}
          emptyState={{ title: t("financial_report.no_category_transactions") }}
          className="w-full gap-3"
        />
      </View>
    );
  } else if (tab === "cashflow") {
    primary = (
      <View className="gap-3">
        <ArthanaSectionHeader title={t("financial_report.categories")} />
        {priorities.map((category) => (
          <ReportPriorityCard
            key={category.id}
            category={category}
            onPress={() =>
              router.push({
                pathname: "/financial-report/category/[id]",
                params: { id: category.id, month },
              })
            }
          />
        ))}
        {historicalNote && <Text className="text-xs text-muted">{historicalNote}</Text>}
      </View>
    );
    secondary = (
      <View className="gap-4">
        <ReportCashflowChart key={month} transactions={transactions} month={month} today={today} />
        <ReportSummaryCard
          title={t("financial_report.cashflow_summary")}
          rows={[
            { label: t("transactions.summary.income"), amount: budget.totalIncome },
            { label: t("transactions.summary.expense"), amount: budget.totalExpense },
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
      </View>
    );
  } else {
    primary = (
      <ReportPocketBalances>
        <ReportSummaryCard
          title={t("financial_report.budget_summary")}
          rows={[
            { label: t("financial_report.total_budget"), amount: budget.totalAllocated },
            { label: t("financial_report.actual"), amount: budgetedExpense },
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
      <ScrollShadow className="flex-1" size={32} visibility="bottom">
        <ScrollView
          key={tab}
          className="flex-1"
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ paddingBottom: Math.max(insets.bottom, 24) }}
        >
          <View className={`mx-auto w-full gap-4 pt-4 ${containerClass}`}>
            {detail ? (
              <Text className="text-sm font-medium text-muted">
                {formatCalendarDate(month, language, true)}
              </Text>
            ) : (
              <ReportPeriodPicker month={month} months={months} onChange={setMonth} />
            )}
            <View className={`w-full gap-5 ${sideBySide ? "flex-row items-start" : ""}`}>
              <View className={columnClass}>{primary}</View>
              {secondary && <View className={columnClass}>{secondary}</View>}
            </View>
          </View>
        </ScrollView>
      </ScrollShadow>
      {showExport && !categoryId && (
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
