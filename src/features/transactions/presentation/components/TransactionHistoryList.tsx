import React, { useMemo } from "react";
import { Pressable, Text, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { Ionicons } from "@expo/vector-icons";
import { Card } from "heroui-native/card";
import { useThemeColor } from "heroui-native/hooks";
import { useTranslation } from "react-i18next";
import {
  groupTransactionsByDate,
  type TransactionListItem,
} from "../../domain/transactionConfig";
import { formatRupiahDisplay } from "@/features/dashboard/domain/dashboardConfig";

export interface TransactionHistoryListProps {
  transactions: readonly TransactionListItem[];
  onPressTransaction?: (transaction: TransactionListItem) => void;
}

export function TransactionHistoryList({
  transactions,
  onPressTransaction,
}: TransactionHistoryListProps) {
  const { t } = useTranslation();
  const [foregroundColor, warningColor] = useThemeColor([
    "foreground",
    "warning",
  ]);
  const currencyPrefix = t("transactions.currency_prefix");

  const dateGroups = useMemo(
    () => groupTransactionsByDate(transactions),
    [transactions]
  );

  if (transactions.length === 0) {
    return (
      <Animated.View
        entering={FadeInDown.duration(300).delay(100)}
        className="mx-auto mt-4 w-full max-w-2xl px-5"
      >
        <Card
          variant="default"
          className="w-full rounded-3xl border border-border bg-surface p-6"
        >
          <Card.Body className="items-center gap-2 p-0">
            <View className="mb-1 h-12 w-12 items-center justify-center rounded-2xl bg-default/70">
              <Ionicons name="receipt-outline" size={22} color={foregroundColor} />
            </View>
            <Text className="text-[16px] font-bold text-foreground">
              {t("transactions.empty.title")}
            </Text>
            <Text className="text-center text-[13px] leading-5 text-muted">
              {t("transactions.empty.subtitle")}
            </Text>
          </Card.Body>
        </Card>
      </Animated.View>
    );
  }

  return (
    <View className="mx-auto mt-4 w-full max-w-2xl gap-4 px-5">
      {dateGroups.map((group, groupIndex) => (
        <Animated.View
          key={group.dateGroupLabel}
          entering={FadeInDown.duration(280).delay(100 + groupIndex * 50)}
          className="gap-2"
        >
          <Text className="px-1 text-[13px] font-bold tracking-wide text-muted">
            {group.dateGroupLabel}
          </Text>

          <Card
            variant="default"
            className="w-full overflow-hidden rounded-3xl border border-border bg-surface p-0"
          >
            <Card.Body className="p-0">
              {group.items.map((item, index) => {
                const isLast = index === group.items.length - 1;
                const isIncome = item.type === "income";
                const amountPrefix = isIncome ? "+" : "-";

                const iconBgClass = "bg-default/70";
                const iconColor = foregroundColor;

                return (
                  <React.Fragment key={item.id}>
                    <Pressable
                      onPress={() => onPressTransaction?.(item)}
                      accessibilityRole="button"
                      className="flex-row items-center gap-3.5 px-4 py-4 active:bg-default/40"
                    >
                      <View
                        className={`h-11 w-11 items-center justify-center rounded-2xl ${iconBgClass}`}
                      >
                        <Ionicons name={item.iconName} size={20} color={iconColor} />
                      </View>

                      <View className="flex-1 gap-1">
                        <Text
                          numberOfLines={1}
                          className="text-[15px] font-semibold text-foreground"
                        >
                          {item.title}
                        </Text>

                        <Text
                          numberOfLines={1}
                          className="text-[12px] font-medium text-muted"
                        >
                          {item.pocketLabel} · {item.timeLabel}
                        </Text>
                      </View>

                      <View className="flex-row items-center gap-1.5">
                        <Text
                          style={{ fontVariant: ["tabular-nums"] }}
                          className={`text-[15px] font-bold ${
                            isIncome ? "text-accent" : "text-foreground"
                          }`}
                        >
                          {amountPrefix}
                          {formatRupiahDisplay(item.amount, currencyPrefix)}
                        </Text>

                        {item.isImpulsive && (
                          <View
                            accessible
                            accessibilityLabel={t("transactions.badges.impulsive")}
                          >
                            <Ionicons name="alert-circle" size={15} color={warningColor} />
                          </View>
                        )}
                      </View>
                    </Pressable>

                    {!isLast ? <View className="mx-4 h-px bg-border/50" /> : null}
                  </React.Fragment>
                );
              })}
            </Card.Body>
          </Card>
        </Animated.View>
      ))}
    </View>
  );
}
