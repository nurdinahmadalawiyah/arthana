import { useMemo, useState } from "react";
import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BodyWrapper, FLOATING_TAB_BAR_OFFSET } from "@/shared/components/layout";
import { ArthanaCatMascot } from "@/shared/components/ui";
import { useResponsive } from "@/shared/hooks/useResponsive";
import { TransactionHeaderSummary } from "../components/TransactionHeaderSummary";
import {
  MOCK_TRANSACTIONS,
  TransactionFilterType,
  TransactionListItem,
} from "../../domain/transactionConfig";
import { TransactionFilterBar } from "../components/TransactionFilterBar";
import { TransactionHistoryList } from "../components/TransactionHistoryList";
import { TransactionSearchButton } from "../components/TransactionSearchButton";

export function TransactionScreen() {
  const insets = useSafeAreaInsets();
  const { isTabletLayout } = useResponsive();
  const bottomContentInset =
    Math.max(insets.bottom, 14) + (isTabletLayout ? 0 : FLOATING_TAB_BAR_OFFSET);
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

  const searchButton = (
    <TransactionSearchButton
      transactions={MOCK_TRANSACTIONS}
      selectedFilter={selectedFilter}
      onSelectFilter={setSelectedFilter}
      searchPocketNames
    />
  );

  const handleOpenAddSheet = () => {
    // TODO: Buka AddTransactionSheet (@lodev09/react-native-true-sheet)
  };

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
            onPressAdd={handleOpenAddSheet}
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
              onPressAdd={handleOpenAddSheet}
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
              <TransactionFilterBar
                selectedFilter={selectedFilter}
                onSelectFilter={setSelectedFilter}
                className="w-full grow-0"
                contentContainerClassName="items-center gap-2 pb-1"
              />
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
                transactions={MOCK_TRANSACTIONS}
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
          onPressAdd={handleOpenAddSheet}
          showSummaryCard={false}
          headerAction={searchButton}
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
        <TransactionFilterBar selectedFilter={selectedFilter} onSelectFilter={setSelectedFilter} />
      </View>

      <TransactionHistoryList
        transactions={MOCK_TRANSACTIONS}
        filter={selectedFilter}
        onPressTransaction={handleSelectTransaction}
      />

      <View style={{ height: bottomContentInset }} />
    </BodyWrapper>
  );
}
