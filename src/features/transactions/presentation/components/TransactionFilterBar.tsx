import React from "react";
import { ScrollView } from "react-native";
import { useTranslation } from "react-i18next";
import { ArthanaChip } from "@/shared/components/ui";
import { TRANSACTION_FILTERS, type TransactionFilterType } from "../../domain/transactionConfig";

export interface TransactionFilterBarProps {
  selectedFilter: TransactionFilterType;
  onSelectFilter: (filter: TransactionFilterType) => void;
  className?: string;
  contentContainerClassName?: string;
}

export function TransactionFilterBar({
  selectedFilter,
  onSelectFilter,
  className,
  contentContainerClassName,
}: TransactionFilterBarProps) {
  const { t } = useTranslation();

  return (
    <ScrollView
      horizontal
      keyboardShouldPersistTaps="handled"
      showsHorizontalScrollIndicator={false}
      className={className ?? "mx-auto w-full max-w-2xl grow-0"}
      contentContainerClassName={contentContainerClassName ?? "items-center gap-2 px-5 pt-4"}
    >
      {TRANSACTION_FILTERS.map((filter) => {
        const isActive = selectedFilter === filter;

        return (
          <ArthanaChip
            key={filter}
            size="md"
            variant={isActive ? "primary" : "secondary"}
            color={isActive ? "accent" : "default"}
            onPress={() => onSelectFilter(filter)}
            accessibilityRole="button"
            accessibilityState={{ selected: isActive }}
          >
            {t(`transactions.filters.${filter}`)}
          </ArthanaChip>
        );
      })}
    </ScrollView>
  );
}
