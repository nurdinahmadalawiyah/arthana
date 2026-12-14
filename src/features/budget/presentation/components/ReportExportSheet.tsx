import { useRef, useState, type ComponentRef } from "react";
import { ScrollView, Text, View } from "react-native";
import { useTranslation } from "react-i18next";
import { formatRupiahDisplay } from "@/core/utils/currency";
import {
  DEFAULT_TRANSACTION_FILTERS,
  filterTransactions,
  type TransactionListItem,
} from "@/features/transactions/domain/transactionConfig";
import {
  ArthanaBottomSheet,
  ArthanaButton,
  ArthanaGroupedCard,
  ArthanaSheetScrollView,
  ArthanaTab,
  formatCalendarDate,
} from "@/shared/components/ui";
import { useResponsive } from "@/shared/hooks/useResponsive";
import type { MonthlyBudget } from "../../domain/monthlyBudget";
import { ReportSummaryCard } from "./ReportSummaryCard";

const FORMATS = [
  { value: "pdf", label: "PDF", iconName: "documentText" },
  { value: "csv", label: "CSV", iconName: "grid" },
] as const;

function CsvPreview({
  month,
  transactions,
}: {
  month: string;
  transactions: readonly TransactionListItem[];
}) {
  const { t } = useTranslation();
  const rows = filterTransactions(transactions, {
    ...DEFAULT_TRANSACTION_FILTERS,
    period: { kind: "month", month },
  });
  const sample = rows.slice(0, 3);

  return (
    <ArthanaGroupedCard>
      <View className="gap-3 p-4">
        <Text accessibilityRole="header" className="text-base font-bold text-foreground">
          {t("financial_report.export.transactions")}
        </Text>
        {sample.map((tx) => (
          <View
            key={tx.id}
            className="flex-row flex-wrap items-baseline justify-between gap-x-3 border-t border-border pt-2"
          >
            <View className="min-w-28 flex-1 gap-0.5">
              <Text className="font-semibold text-foreground">{tx.title}</Text>
              <Text className="text-xs text-muted">
                {tx.dateGroupLabel} · {t(`transactions.summary.${tx.type}`)}
              </Text>
            </View>
            <Text className="text-sm font-semibold text-foreground tabular-nums">
              {formatRupiahDisplay(tx.amount)}
            </Text>
          </View>
        ))}
        {rows.length === 0 && (
          <Text className="text-sm text-muted">{t("financial_report.export.empty")}</Text>
        )}
        {rows.length > sample.length && (
          <Text className="text-xs text-muted">
            {t("financial_report.export.sample", { shown: sample.length, total: rows.length })}
          </Text>
        )}
      </View>
    </ArthanaGroupedCard>
  );
}

export function ReportExportSheet({
  month,
  budget,
  transactions,
  historicalNote,
  onDismissed,
}: {
  month: string;
  budget: MonthlyBudget;
  transactions: readonly TransactionListItem[];
  historicalNote?: string;
  onDismissed: () => void;
}) {
  const { t, i18n } = useTranslation();
  const { isTabletLayout } = useResponsive();
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const [isOpen, setIsOpen] = useState(true);
  const [format, setFormat] = useState<"pdf" | "csv">("pdf");
  const period = formatCalendarDate(month, i18n.resolvedLanguage ?? "id", true);
  const isOverBudget = budget.budgetBalance < 0;
  const content = (
    <View className="gap-3">
      <ArthanaTab
        value={format}
        onValueChange={setFormat}
        items={FORMATS}
        accessibilityLabel={t("financial_report.export.format")}
        preferredTabWidth="fill"
        triggerClassName="min-h-9"
      />
      <Text className="text-sm font-semibold text-muted" accessibilityLiveRegion="polite">
        {`Arthana-${month}.${format}`}
      </Text>
      {format === "pdf" ? (
        <ReportSummaryCard
          title={t("financial_report.export.summary")}
          rows={[
            { label: t("transactions.summary.income"), amount: budget.totalIncome },
            { label: t("transactions.summary.expense"), amount: budget.totalExpense },
            {
              label: t("financial_report.net_cashflow"),
              amount: budget.totalIncome - budget.totalExpense,
            },
            { label: t("financial_report.total_budget"), amount: budget.totalAllocated },
          ]}
          total={{
            label: t(isOverBudget ? "financial_report.over_limit" : "financial_report.remaining"),
            amount: Math.abs(budget.budgetBalance),
          }}
          note={historicalNote}
        />
      ) : (
        <CsvPreview month={month} transactions={transactions} />
      )}
    </View>
  );

  return (
    <ArthanaBottomSheet
      isOpen={isOpen}
      onOpenChange={setIsOpen}
      onDismissed={onDismissed}
      title={t("financial_report.export.preview")}
      description={period}
      scrollableRef={scrollRef}
      footer={
        <ArthanaButton size="md" onPress={() => setIsOpen(false)}>
          {t("financial_report.export.close")}
        </ArthanaButton>
      }
    >
      {isTabletLayout ? (
        content
      ) : (
        <ArthanaSheetScrollView
          ref={scrollRef}
          className="shrink"
          showsVerticalScrollIndicator={false}
        >
          {content}
        </ArthanaSheetScrollView>
      )}
    </ArthanaBottomSheet>
  );
}
