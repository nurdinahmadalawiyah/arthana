import {
  type TransactionListItem,
  groupTransactionsByDate,
} from "@/features/transactions/presentation/models/transaction-list-model";
import React, { useMemo } from "react";
import { useRouter } from "expo-router";
import { Text, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useThemeColor } from "heroui-native/hooks";
import { useTranslation } from "react-i18next";
import { formatRupiahDisplay } from "@/core/utils/currency";
import {
  ArthanaEmptyState,
  ArthanaGroupedCard,
  ArthanaIcon,
  ArthanaIconBox,
  type ArthanaEmptyStateProps,
} from "@/shared/components/ui";
import { filterTransactions, type TransactionFilters } from "../../domain/transactionConfig";
import { useExpenseSubcategories } from "../hooks/useExpenseSubcategories";

export interface TransactionHistoryListProps {
  transactions: readonly TransactionListItem[];
  filter: TransactionFilters;
  query?: string;
  searchPocketNames?: boolean;
  pocketId?: string;
  beforeOpenTransaction?: (open: () => void) => void;
  emptyState?: ArthanaEmptyStateProps;
  className?: string;
}

export function TransactionHistoryList({
  transactions,
  filter,
  query = "",
  searchPocketNames = false,
  pocketId,
  beforeOpenTransaction,
  emptyState,
  className,
}: TransactionHistoryListProps) {
  const { t } = useTranslation();
  const router = useRouter();
  const { getLabel } = useExpenseSubcategories();
  const [warningColor, mutedColor] = useThemeColor(["warning", "muted"]);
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
      ? { title: t("search.no_transactions"), description: t("search.try_again") }
      : transactions.length
        ? { title: t("search.no_transactions"), description: t("transactions.filters.try_again") }
        : { title: t("transactions.empty.title"), description: t("transactions.empty.subtitle") };
    return (
      <Animated.View
        entering={FadeInDown.duration(300).delay(100)}
        className={className ?? "mx-auto mt-4 w-full max-w-2xl px-5"}
      >
        <ArthanaEmptyState {...(emptyState ?? message)} />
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
              const isGoal = item.type === "goal";
              const isIncoming =
                item.type === "income" || (isTransfer && item.destinationPocketId === pocketId);
              const amountPrefix =
                isGoal || (isTransfer && !pocketId) ? "" : isIncoming ? "+" : "-";
              const pocketLabel = isTransfer
                ? `${item.pocketLabel} → ${item.destinationPocketLabel}`
                : item.pocketLabel;
              const subcategory =
                item.type === "expense" && item.subcategoryId
                  ? getLabel(item.subcategoryId)
                  : undefined;
              const kindLabel = isGoal
                ? t("transactions.summary.goal")
                : subcategory !== item.title
                  ? subcategory
                  : undefined;
              const subtitle = [kindLabel, pocketLabel, item.timeLabel].filter(Boolean).join(" · ");
              const openTransaction = () => {
                const open = () =>
                  router.push({ pathname: "/transaction/[id]", params: { id: item.id } });
                if (beforeOpenTransaction) beforeOpenTransaction(open);
                else open();
              };

              return (
                <React.Fragment key={item.id}>
                  <ArthanaGroupedCard.Row onPress={openTransaction}>
                    <ArthanaIconBox name={item.iconName} tone={isGoal ? "accent" : "neutral"} />

                    <View className="flex-1 gap-1">
                      <Text numberOfLines={1} className="text-[15px] font-semibold text-foreground">
                        {item.title}
                      </Text>

                      <Text
                        numberOfLines={isTransfer || isGoal || subcategory ? 2 : 1}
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
                      <ArthanaIcon name="chevronRight" size={14} color={mutedColor} />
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
