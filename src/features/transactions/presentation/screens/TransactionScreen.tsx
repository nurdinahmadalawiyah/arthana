import { ArthanaSplitLayout } from "@/shared/components/layout/ArthanaSplitLayout";
import { ArthanaMeasuredMascot } from "@/shared/components/ui/ArthanaMeasuredMascot";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BodyWrapper, FLOATING_TAB_BAR_OFFSET } from "@/shared/components/layout";
import { useResponsive } from "@/shared/hooks/useResponsive";
import { TransactionHeaderSummary } from "../components/TransactionHeaderSummary";
import { DEFAULT_TRANSACTION_FILTERS } from "../../domain/transactionConfig";
import { usePreviewTransactions } from "../hooks/usePreviewTransactions";
import { getLocalTransactionDate } from "../../domain/transactionEntry";
import { TransactionFilterBar } from "../components/TransactionFilterBar";
import { TransactionHistoryList } from "../components/TransactionHistoryList";
import { TransactionSearchButton } from "../components/TransactionSearchButton";

export function TransactionScreen() {
  const insets = useSafeAreaInsets();
  const { isTabletLayout } = useResponsive();
  const bottomContentInset =
    Math.max(insets.bottom, 14) + (isTabletLayout ? 0 : FLOATING_TAB_BAR_OFFSET);
  const [selectedFilter, setSelectedFilter] = useState(DEFAULT_TRANSACTION_FILTERS);
  const { i18n } = useTranslation();
  const language = i18n.resolvedLanguage ?? "id";
  const transactions = usePreviewTransactions(language);
  const currentMonth = getLocalTransactionDate(new Date()).slice(0, 7);

  const { totalIncome, totalExpense, impulsiveCount } = useMemo(() => {
    let income = 0;
    let expense = 0;
    let impulsive = 0;

    for (const tx of transactions) {
      if (tx.type === "income") {
        income += tx.amount;
      } else if (tx.type === "expense") {
        expense += tx.amount;
        if (tx.isImpulsive && tx.date.startsWith(currentMonth)) impulsive += 1;
      }
    }

    return {
      totalIncome: income,
      totalExpense: expense,
      impulsiveCount: impulsive,
    };
  }, [transactions, currentMonth]);

  const filterProps = {
    transactions,
    selectedFilter,
    onSelectFilter: setSelectedFilter,
    includePockets: true,
  };
  const searchButton = <TransactionSearchButton {...filterProps} showLabel={isTabletLayout} />;

  if (isTabletLayout) {
    return (
      <BodyWrapper
        scrollable={false}
        noPadding
        header={
          <TransactionHeaderSummary
            totalIncome={totalIncome}
            totalExpense={totalExpense}
            impulsiveCount={impulsiveCount}
            showSummaryCard={false}
            headerAction={searchButton}
          />
        }
      >
        <ArthanaSplitLayout variant="summary" className="mx-auto w-full max-w-5xl px-8">
          <ArthanaSplitLayout.Primary summary style={{ paddingBottom: bottomContentInset }}>
            <TransactionHeaderSummary
              totalIncome={totalIncome}
              totalExpense={totalExpense}
              impulsiveCount={impulsiveCount}
              showTitle={false}
              className="w-full gap-4"
            />

            <ArthanaMeasuredMascot
              pose={impulsiveCount > 0 ? "pose_22_jeda_dulu" : "pose_02_catat_dulu"}
            />
          </ArthanaSplitLayout.Primary>

          <ArthanaSplitLayout.Secondary className="flex-1">
            <View className="bg-background pb-1">
              <TransactionFilterBar {...filterProps} layout="inline" />
            </View>

            <ScrollView
              className="flex-1"
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{
                paddingBottom: bottomContentInset,
              }}
            >
              <TransactionHistoryList
                transactions={transactions}
                filter={selectedFilter}
                className="mt-3 w-full gap-4"
              />
            </ScrollView>
          </ArthanaSplitLayout.Secondary>
        </ArthanaSplitLayout>
      </BodyWrapper>
    );
  }

  return (
    <BodyWrapper
      scrollable
      noPadding
      stickyHeaderIndices={[1]}
      header={
        <TransactionHeaderSummary
          totalIncome={totalIncome}
          totalExpense={totalExpense}
          impulsiveCount={impulsiveCount}
          showSummaryCard={false}
          headerAction={searchButton}
        />
      }
    >
      <TransactionHeaderSummary
        totalIncome={totalIncome}
        totalExpense={totalExpense}
        impulsiveCount={impulsiveCount}
        showTitle={false}
      />

      <View className="bg-background py-2">
        <View className="mx-auto w-full max-w-2xl px-5">
          <TransactionFilterBar {...filterProps} />
        </View>
      </View>

      <TransactionHistoryList transactions={transactions} filter={selectedFilter} />

      <View style={{ height: bottomContentInset }} />
    </BodyWrapper>
  );
}
