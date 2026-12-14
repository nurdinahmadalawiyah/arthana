import { Fragment, useMemo, useState } from "react";
import { ScrollView, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { useThemeColor } from "heroui-native/hooks";
import { ScrollShadow } from "heroui-native/scroll-shadow";
import { useTranslation } from "react-i18next";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { formatRupiahDisplay } from "@/core/utils/currency";
import { usePocketPreviewStore } from "@/features/dashboard/presentation/store/pocketPreviewStore";
import { GoalMonthlySummary } from "@/features/goals/presentation/components/goal-monthly-summary";
import { getLocalTransactionDate } from "@/features/transactions/domain/transactionEntry";
import { usePreviewTransactions } from "@/features/transactions/presentation/hooks/usePreviewTransactions";
import { AppBarWrapper, BodyWrapper } from "@/shared/components/layout";
import {
  ArthanaGroupedCard,
  ArthanaIcon,
  ArthanaSectionHeader,
  ArthanaTab,
  Button,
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

export function FinancialReportScreen({ initialMonth }: { initialMonth?: string }) {
  const router = useRouter();
  const foreground = useThemeColor("foreground");
  const warning = useThemeColor("warning");
  const accent = useThemeColor("accent");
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
  const cashflowOverview = tab === "cashflow";
  const sideBySide = isTabletLayout || (cashflowOverview && hasTabletSpace);
  const containerClass = hasTabletSpace ? "max-w-5xl px-8" : "max-w-2xl px-5";
  const columnClass = sideBySide ? "w-0 min-w-0 flex-1" : "w-full";
  const transactions = usePreviewTransactions(language);
  const allocations = usePocketPreviewStore((state) => state.categoryAllocations);
  const goals = usePocketPreviewStore((state) => state.goals);
  const budget = useMemo(
    () => getMonthlyBudget(transactions, allocations, month),
    [transactions, allocations, month]
  );
  const priorities = getCategoryPriorities(budget);
  const months = useMemo(() => {
    const values = new Set([currentMonth, month]);
    for (const transaction of transactions) values.add(transaction.date.slice(0, 7));
    for (const goal of goals) {
      for (const entry of goal.contributions) values.add(entry.date.slice(0, 7));
    }
    return [...values].sort();
  }, [transactions, goals, currentMonth, month]);
  const historicalNote =
    month !== currentMonth ? t("financial_report.current_allocations") : undefined;
  const budgetedExpense = budget.totalAllocated - budget.budgetBalance;
  const unbudgetedExpense = budget.totalExpense - budgetedExpense;
  const { impulsiveCount, impulsiveAmount } = useMemo(() => {
    let count = 0;
    let amount = 0;
    for (const tx of transactions) {
      if (tx.type === "expense" && tx.isImpulsive && tx.date.startsWith(month)) {
        count += 1;
        amount += tx.amount;
      }
    }
    return { impulsiveCount: count, impulsiveAmount: amount };
  }, [transactions, month]);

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
            { value: "balances", label: t("dashboard.total_balance_label") },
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
                  onPress={() =>
                    router.push({
                      pathname: "/category/[id]",
                      params: { id: category.id },
                    })
                  }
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
        <GoalMonthlySummary month={month} />
        {!sideBySide && impulsiveCard}
      </View>
    );
  } else {
    primary = (
      <ReportPocketBalances>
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
      <ScrollShadow className="flex-1" size={32} visibility="bottom">
        <ScrollView
          key={tab}
          className="flex-1"
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ paddingBottom: Math.max(insets.bottom, 24) }}
        >
          <View className={`mx-auto w-full gap-4 pt-4 ${containerClass}`}>
            <ReportPeriodPicker month={month} months={months} onChange={setMonth} />
            <View className={`w-full gap-5 ${sideBySide ? "flex-row items-start" : ""}`}>
              <View className={columnClass}>{primary}</View>
              {secondary && <View className={columnClass}>{secondary}</View>}
            </View>
          </View>
        </ScrollView>
      </ScrollShadow>
      {showExport && (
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
