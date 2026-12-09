import React, { useMemo } from "react";
import { Text, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { Card } from "heroui-native/card";
import { useThemeColor } from "heroui-native/hooks";
import { useTranslation } from "react-i18next";
import { formatRupiahDisplay } from "@/core/utils/currency";
import { ArthanaGroupedCard, ArthanaIcon, ArthanaIconBox } from "@/shared/components/ui";
import {
  filterTransactions,
  groupTransactionsByDate,
  type TransactionFilters,
  type TransactionListItem,
} from "../../domain/transactionConfig";
import { useExpenseSubcategories } from "../hooks/useExpenseSubcategories";

export interface TransactionHistoryListProps {
  transactions: readonly TransactionListItem[];
  filter: TransactionFilters;
  query?: string;
  searchPocketNames?: boolean;
  pocketId?: string;
  onPressTransaction?: (transaction: TransactionListItem) => void;
  className?: string;
}

export function TransactionHistoryList({
  transactions,
  filter,
  query = "",
  searchPocketNames = false,
  pocketId,
  onPressTransaction,
  className,
}: TransactionHistoryListProps) {
  const { t } = useTranslation();
  const { getLabel } = useExpenseSubcategories();
  const warningColor = useThemeColor("warning");
  const currencyPrefix = t("transactions.currency_prefix");

  const dateGroups = useMemo(
    () =>
      groupTransactionsByDate(
        filterTransactions(transactions, filter, query, searchPocketNames, getLabel)
      ),
    [transactions, filter, query, searchPocketNames, getLabel]
  );

  if (dateGroups.length === 0) {
    const message = query.trim()
      ? { title: t("search.no_transactions"), subtitle: t("search.try_again") }
      : transactions.length
        ? { title: t("search.no_transactions"), subtitle: t("transactions.filters.try_again") }
        : undefined;
    return (
      <Animated.View
        entering={FadeInDown.duration(300).delay(100)}
        className={className ?? "mx-auto mt-4 w-full max-w-2xl px-5"}
      >
        <Card variant="default" className="w-full rounded-3xl border border-border bg-surface p-6">
          <Card.Body className="items-center gap-2 p-0">
            <ArthanaIconBox name="transactionsOutline" size={22} className="mb-1 h-12 w-12" />
            <Text className="text-[16px] font-bold text-foreground">
              {message?.title ?? t("transactions.empty.title")}
            </Text>
            <Text className="text-center text-[13px] leading-5 text-muted">
              {message?.subtitle ?? t("transactions.empty.subtitle")}
            </Text>
          </Card.Body>
        </Card>
      </Animated.View>
    );
  }

  return (
    <View className={className ?? "mx-auto mt-4 w-full max-w-2xl gap-4 px-5"}>
      {dateGroups.map((group, groupIndex) => (
        <Animated.View
          key={group.dateGroupLabel}
          entering={FadeInDown.duration(280).delay(100 + groupIndex * 50)}
          className="gap-2"
        >
          <Text className="px-1 text-[13px] font-bold tracking-wide text-muted">
            {group.dateGroupLabel}
          </Text>

          <ArthanaGroupedCard>
            {group.items.map((item, index) => {
              const isLast = index === group.items.length - 1;
              const isTransfer = item.type === "transfer";
              const isIncoming =
                item.type === "income" || (isTransfer && item.destinationPocketId === pocketId);
              const amountPrefix = isIncoming ? "+" : isTransfer && !pocketId ? "" : "-";
              const pocketLabel = isTransfer
                ? `${item.pocketLabel} → ${item.destinationPocketLabel}`
                : item.pocketLabel;
              const subcategory =
                item.type === "expense" && item.subcategoryId
                  ? getLabel(item.subcategoryId)
                  : undefined;
              const subtitle =
                subcategory && subcategory !== item.title
                  ? `${subcategory} · ${pocketLabel} · ${item.timeLabel}`
                  : `${pocketLabel} · ${item.timeLabel}`;

              return (
                <React.Fragment key={item.id}>
                  <ArthanaGroupedCard.Row
                    accessibilityRole={onPressTransaction ? "button" : undefined}
                    onPress={onPressTransaction && (() => onPressTransaction(item))}
                  >
                    <ArthanaIconBox name={item.iconName} tone="neutral" />

                    <View className="flex-1 gap-1">
                      <Text numberOfLines={1} className="text-[15px] font-semibold text-foreground">
                        {item.title}
                      </Text>

                      <Text
                        numberOfLines={isTransfer || subcategory ? 2 : 1}
                        className="text-[12px] font-medium text-muted"
                      >
                        {subtitle}
                      </Text>
                    </View>

                    <View className="flex-row items-center gap-1.5">
                      <Text
                        style={{ fontVariant: ["tabular-nums"] }}
                        className={`text-[15px] font-bold ${
                          isIncoming ? "text-accent" : "text-foreground"
                        }`}
                      >
                        {amountPrefix}
                        {formatRupiahDisplay(item.amount, currencyPrefix)}
                      </Text>

                      {item.isImpulsive && (
                        <View accessible accessibilityLabel={t("transactions.badges.impulsive")}>
                          <ArthanaIcon name="alertCircle" size={15} color={warningColor} />
                        </View>
                      )}
                    </View>
                  </ArthanaGroupedCard.Row>

                  {!isLast ? <ArthanaGroupedCard.Divider /> : null}
                </React.Fragment>
              );
            })}
          </ArthanaGroupedCard>
        </Animated.View>
      ))}
    </View>
  );
}
