import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BodyWrapper, FLOATING_TAB_BAR_OFFSET } from "@/shared/components/layout";
import { ArthanaCatMascot } from "@/shared/components/ui";
import { useResponsive } from "@/shared/hooks/useResponsive";
import { TransactionHeaderSummary } from "../components/TransactionHeaderSummary";
import {
  compareTransactionDates,
  DEFAULT_TRANSACTION_FILTERS,
  getRecordedTransactionItems,
  type TransactionListItem,
} from "../../domain/transactionConfig";
import { listDemoPockets } from "@/features/dashboard/domain/categoryDetailConfig";
import { usePocketPreviewStore } from "@/features/dashboard/presentation/store/pocketPreviewStore";
import { getMockTransactions } from "../../domain/transactionMocks";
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
  const edits = usePocketPreviewStore((state) => state.edits);
  const recorded = usePocketPreviewStore((state) => state.transactions);
  const transactions = useMemo(() => {
    const pockets = listDemoPockets().map((pocket) => ({
      id: pocket.id,
      name: edits[pocket.id]?.name ?? pocket.name,
    }));
    const added = getRecordedTransactionItems(recorded, language, (id) => edits[id]?.name);
    return [...added, ...getMockTransactions(pockets, language)].sort(compareTransactionDates);
  }, [language, edits, recorded]);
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
  const searchButton = <TransactionSearchButton {...filterProps} />;

  const handleSelectTransaction = (_transaction: TransactionListItem) => {
    // TODO: Buka detail / edit transaksi
  };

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
        <View className="mx-auto w-full max-w-5xl flex-1 flex-row items-stretch gap-6 px-8 pt-2">
          <View className="w-[38%] justify-between gap-4">
            <TransactionHeaderSummary
              totalIncome={totalIncome}
              totalExpense={totalExpense}
              impulsiveCount={impulsiveCount}
              showTitle={false}
              className="w-full gap-4"
            />

            <View style={{ paddingBottom: bottomContentInset }} className="items-center">
              <ArthanaCatMascot
                size={260}
                pose={impulsiveCount > 0 ? "pose_22_jeda_dulu" : "pose_02_catat_dulu"}
              />
            </View>
          </View>

          <View className="flex-1">
            <View className="bg-background pb-1">
              <TransactionFilterBar {...filterProps} />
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
                onPressTransaction={handleSelectTransaction}
                className="mt-3 w-full gap-4"
              />
            </ScrollView>
          </View>
        </View>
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

      <TransactionHistoryList
        transactions={transactions}
        filter={selectedFilter}
        onPressTransaction={handleSelectTransaction}
      />

      <View style={{ height: bottomContentInset }} />
    </BodyWrapper>
  );
}
