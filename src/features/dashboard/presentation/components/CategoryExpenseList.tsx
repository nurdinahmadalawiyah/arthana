import { useCallback, useMemo, useRef, useState, type ComponentRef } from "react";
import { Pressable, ScrollView, Text, View, useWindowDimensions } from "react-native";
import { useTranslation } from "react-i18next";
import { useThemeColor } from "heroui-native/hooks";
import { ScrollShadow } from "heroui-native/scroll-shadow";
import { formatRupiahDisplay } from "@/core/utils/currency";
import {
  DEFAULT_TRANSACTION_FILTERS,
  EXPENSE_SUBCATEGORIES,
  getExpenseSubcategories,
  type ExpenseCategory,
  type SelectableExpenseSubcategory,
  type TransactionListItem,
} from "@/features/transactions/domain/transactionConfig";
import { TransactionHistoryList } from "@/features/transactions/presentation/components/TransactionHistoryList";
import { EXPENSE_SUBCATEGORY_ICONS } from "@/features/transactions/presentation/expenseSubcategoryIcons";
import { usePreviewTransactions } from "@/features/transactions/presentation/hooks/usePreviewTransactions";
import {
  ArthanaBottomSheet,
  ArthanaIcon,
  ArthanaIconBox,
  ArthanaSectionHeader,
  formatCalendarDate,
} from "@/shared/components/ui";
import { useResponsive } from "@/shared/hooks/useResponsive";

interface ExpenseSummary {
  total: number;
  transactions: TransactionListItem[];
}

export function CategoryExpenseList({
  categoryId,
  month,
}: {
  categoryId: ExpenseCategory;
  month: string;
}) {
  const { t, i18n } = useTranslation();
  const language = i18n.resolvedLanguage ?? "id";
  const transactions = usePreviewTransactions(language);
  const subcategories = getExpenseSubcategories(categoryId);
  const { isTabletLayout } = useResponsive();
  const { width, fontScale } = useWindowDimensions();
  const tileWidth = width < 320 || fontScale >= 1.6 ? "100%" : "50%";
  const [overlayColor, mutedColor] = useThemeColor(["overlay", "muted"]);
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const [history, setHistory] = useState<{
    id: SelectableExpenseSubcategory;
    isOpen: boolean;
  } | null>(null);
  const finishClose = useCallback(() => setHistory(null), [setHistory]);
  const monthLabel = formatCalendarDate(month, language, true);
  const currencyPrefix = t("transactions.currency_prefix");

  const expenseSummaries = useMemo(() => {
    const summaries = new Map<SelectableExpenseSubcategory, ExpenseSummary>();
    for (const transaction of transactions) {
      if (
        transaction.type !== "expense" ||
        transaction.categoryId !== categoryId ||
        !transaction.subcategoryId ||
        !transaction.date.startsWith(`${month}-`)
      )
        continue;

      // Legacy records could share these two choices across both budgets.
      let { subcategoryId } = transaction;
      if (subcategoryId === "other") {
        subcategoryId = categoryId === "essential-needs" ? "other-needs" : "other-lifestyle";
      } else if (subcategoryId === "food-and-drinks" && categoryId === "lifestyle-wants") {
        subcategoryId = "dining-and-coffee";
      }
      if (EXPENSE_SUBCATEGORIES[subcategoryId] !== categoryId) continue;

      const existing = summaries.get(subcategoryId);
      if (existing) {
        existing.total += transaction.amount;
        existing.transactions.push(transaction);
      } else {
        summaries.set(subcategoryId, {
          total: transaction.amount,
          transactions: [transaction],
        });
      }
    }
    return summaries;
  }, [categoryId, month, transactions]);

  const selected = history && expenseSummaries.get(history.id);
  const historyContent = (
    <View className="gap-4 pb-1">
      <View className="gap-1 rounded-2xl border border-border bg-surface px-4 py-3">
        <Text className="text-sm text-muted">{t("dashboard.category_detail.total_spent")}</Text>
        <Text className="text-xl font-extrabold tabular-nums text-foreground">
          {formatRupiahDisplay(selected?.total ?? 0, currencyPrefix)}
        </Text>
      </View>
      {selected ? (
        <TransactionHistoryList
          transactions={selected.transactions}
          filter={DEFAULT_TRANSACTION_FILTERS}
          className="w-full gap-4"
        />
      ) : (
        <Text className="py-2 text-sm text-muted">
          {t("dashboard.category_detail.no_expenses_this_month")}
        </Text>
      )}
    </View>
  );

  return (
    <View className="gap-3">
      <View className="gap-1">
        <ArthanaSectionHeader title={t("dashboard.category_detail.expense_categories")} />
        <Text className="text-xs text-muted">{monthLabel}</Text>
      </View>
      <View className="-mx-1 flex-row flex-wrap">
        {subcategories.map((id) => {
          const label = t(`transactions.subcategories.${id}`);
          const total = formatRupiahDisplay(expenseSummaries.get(id)?.total ?? 0, currencyPrefix);
          return (
            <View key={id} className="px-1 pb-2" style={{ width: tileWidth }}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={label}
                accessibilityValue={{ text: total }}
                className="min-h-28 flex-1 justify-between gap-2 rounded-2xl border border-border bg-surface px-3 py-2.5 active:opacity-80"
                onPress={() => setHistory((current) => current ?? { id, isOpen: true })}
              >
                <View className="flex-row items-center justify-between gap-2">
                  <ArthanaIconBox
                    name={EXPENSE_SUBCATEGORY_ICONS[id]}
                    size={17}
                    className="h-8 w-8 rounded-xl"
                  />
                  <ArthanaIcon name="chevronRight" size={16} color={mutedColor} />
                </View>
                <View className="gap-1">
                  <Text className="text-sm font-medium text-foreground">{label}</Text>
                  <Text className="text-base font-bold tabular-nums text-foreground">{total}</Text>
                </View>
              </Pressable>
            </View>
          );
        })}
      </View>
      {history && (
        <ArthanaBottomSheet
          isOpen={history.isOpen}
          onOpenChange={(open) => {
            if (!open)
              setHistory((current) => (current?.isOpen ? { ...current, isOpen: false } : current));
          }}
          onDismissed={finishClose}
          title={t(`transactions.subcategories.${history.id}`)}
          description={monthLabel}
          closeLabel={t("dashboard.category_detail.close_expenses")}
          compactCloseButton
          withSideSheetScrollShadow
          scrollableRef={scrollRef}
        >
          {isTabletLayout ? (
            historyContent
          ) : (
            <ScrollShadow className="shrink" color={overlayColor} size={36}>
              <ScrollView ref={scrollRef} nestedScrollEnabled className="shrink">
                {historyContent}
              </ScrollView>
            </ScrollShadow>
          )}
        </ArthanaBottomSheet>
      )}
    </View>
  );
}
