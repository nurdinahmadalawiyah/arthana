import { useMemo, useState } from "react";
import { ScrollView, View, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BodyWrapper, FLOATING_TAB_BAR_OFFSET } from "@/shared/components/layout";
import { ArthanaCatMascot } from "@/shared/components/ui";
import { TransactionHeaderSummary } from "../components/TransactionHeaderSummary";
import {
  MOCK_TRANSACTIONS,
  TransactionFilterType,
  TransactionListItem,
} from "../../domain/transactionConfig";
import { TransactionFilterBar } from "../components/TransactionFilterBar";
import { TransactionHistoryList } from "../components/TransactionHistoryList";

export function TransactionScreen() {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const isTablet = width >= 768;
  const [selectedFilter, setSelectedFilter] = useState<TransactionFilterType>("all");

  const { totalIncome, totalExpense, impulsiveCount } = useMemo(() => {
    let income = 0;
    let expense = 0;
    let impulsive = 0;

    for (const tx of MOCK_TRANSACTIONS) {
      if (tx.type === "income") {
        income += tx.amount;
      } else {
        expense += tx.amount;
        if (tx.isImpulsive) impulsive += 1;
      }
    }

    return {
      totalIncome: income,
      totalExpense: expense,
      impulsiveCount: impulsive,
    };
  }, []);

  const filteredTransactions = useMemo(() => {
    switch (selectedFilter) {
      case "income":
        return MOCK_TRANSACTIONS.filter((tx) => tx.type === "income");
      case "expense":
        return MOCK_TRANSACTIONS.filter((tx) => tx.type === "expense");
      case "impulsive":
        return MOCK_TRANSACTIONS.filter((tx) => tx.isImpulsive);
      default:
        return MOCK_TRANSACTIONS;
    }
  }, [selectedFilter]);

  const handleOpenAddSheet = () => {
    // TODO: Buka AddTransactionSheet (@lodev09/react-native-true-sheet)
  };

  const handleSelectTransaction = (_transaction: TransactionListItem) => {
    // TODO: Buka detail / edit transaksi
  };

  if (isTablet) {
    return (
      <BodyWrapper
        scrollable={false}
        noPadding
        header={
          <TransactionHeaderSummary
            totalIncome={totalIncome}
            totalExpense={totalExpense}
            impulsiveCount={impulsiveCount}
            onPressAdd={handleOpenAddSheet}
            showSummaryCard={false}
          />
        }
      >
        <View className="mx-auto w-full max-w-5xl flex-1 flex-row items-stretch gap-6 px-8 pt-2">
          <View className="w-[38%] justify-between gap-4">
            <TransactionHeaderSummary
              totalIncome={totalIncome}
              totalExpense={totalExpense}
              impulsiveCount={impulsiveCount}
              onPressAdd={handleOpenAddSheet}
              showTitle={false}
              className="w-full gap-4"
            />

            <View
              style={{ paddingBottom: Math.max(insets.bottom, 14) + FLOATING_TAB_BAR_OFFSET }}
              className="items-center"
            >
              <ArthanaCatMascot
                size={260}
                pose={impulsiveCount > 0 ? "thinking" : "coin"}
              />
            </View>
          </View>

          <View className="flex-1">
            <View className="bg-background pb-1">
              <TransactionFilterBar
                selectedFilter={selectedFilter}
                onSelectFilter={setSelectedFilter}
                className="w-full grow-0"
                contentContainerClassName="items-center gap-2 pb-1"
              />
            </View>

            <ScrollView
              className="flex-1"
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{
                paddingBottom: Math.max(insets.bottom, 14) + FLOATING_TAB_BAR_OFFSET,
              }}
            >
              <TransactionHistoryList
                transactions={filteredTransactions}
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
          onPressAdd={handleOpenAddSheet}
          showSummaryCard={false}
        />
      }
    >
      <TransactionHeaderSummary
        totalIncome={totalIncome}
        totalExpense={totalExpense}
        impulsiveCount={impulsiveCount}
        onPressAdd={handleOpenAddSheet}
        showTitle={false}
      />

      <View className="bg-background py-1">
        <TransactionFilterBar
          selectedFilter={selectedFilter}
          onSelectFilter={setSelectedFilter}
        />
      </View>

      <TransactionHistoryList
        transactions={filteredTransactions}
        onPressTransaction={handleSelectTransaction}
      />

      <View style={{ height: Math.max(insets.bottom, 14) + FLOATING_TAB_BAR_OFFSET }} />
    </BodyWrapper>
  );
}
