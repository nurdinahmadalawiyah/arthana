import { useCallback, useMemo, useRef, useState, type ComponentRef } from "react";
import { Pressable, ScrollView, Text, View, useWindowDimensions } from "react-native";
import { useTranslation } from "react-i18next";
import { useThemeColor } from "heroui-native/hooks";
import { ScrollShadow } from "heroui-native/scroll-shadow";
import { formatRupiahDisplay } from "@/core/utils/currency";
import {
  DEFAULT_TRANSACTION_FILTERS,
  getExpenseCategoryForSubcategory,
  getExpenseSubcategories,
  type ExpenseCategory,
  type SelectableExpenseSubcategory,
  type TransactionListItem,
} from "@/features/transactions/domain/transactionConfig";
import { TransactionHistoryList } from "@/features/transactions/presentation/components/TransactionHistoryList";
import { getExpenseSubcategoryIcon } from "@/features/transactions/presentation/expenseSubcategoryIcons";
import { useExpenseSubcategories } from "@/features/transactions/presentation/hooks/useExpenseSubcategories";
import { usePreviewTransactions } from "@/features/transactions/presentation/hooks/usePreviewTransactions";
import {
  ArthanaBottomSheet,
  ArthanaIcon,
  ArthanaIconBox,
  ArthanaSectionHeader,
  formatCalendarDate,
} from "@/shared/components/ui";
import { useResponsive } from "@/shared/hooks/useResponsive";
import { CreateExpenseSubcategorySheet } from "./CreateExpenseSubcategorySheet";

interface ExpenseSummary {
  total: number;
  transactions: TransactionListItem[];
}

type ExpenseSheet =
  | { kind: "create" }
  | {
      kind: "history";
      id: SelectableExpenseSubcategory;
      isOpen: boolean;
    };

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
  const { customSubcategories, getLabel } = useExpenseSubcategories();
  const subcategories = getExpenseSubcategories(categoryId, customSubcategories);
  const { isTabletLayout } = useResponsive();
  const { width, fontScale } = useWindowDimensions();
  const tileWidth = width < 320 || fontScale >= 1.6 ? "100%" : "50%";
  const [overlayColor, mutedColor] = useThemeColor(["overlay", "muted"]);
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const [sheet, setSheet] = useState<ExpenseSheet | null>(null);
  const history = sheet?.kind === "history" ? sheet : null;
  const finishClose = useCallback(() => setSheet(null), [setSheet]);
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
      if (getExpenseCategoryForSubcategory(subcategoryId, customSubcategories) !== categoryId)
        continue;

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
  }, [categoryId, customSubcategories, month, transactions]);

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
        <ArthanaSectionHeader
          title={t("dashboard.category_detail.expense_categories")}
          actionLabel={t("dashboard.create_expense_category.action")}
          onPressAction={() => setSheet((current) => current ?? { kind: "create" })}
        />
        <Text className="text-xs text-muted">{monthLabel}</Text>
      </View>
      <View className="-mx-1 flex-row flex-wrap">
        {subcategories.map((id) => {
          const label = getLabel(id);
          const total = formatRupiahDisplay(expenseSummaries.get(id)?.total ?? 0, currencyPrefix);
          return (
            <View key={id} className="px-1 pb-2" style={{ width: tileWidth }}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={label}
                accessibilityValue={{ text: total }}
                className="min-h-28 flex-1 justify-between gap-2 rounded-2xl border border-border bg-surface px-3 py-2.5 active:opacity-80"
                onPress={() =>
                  setSheet((current) => current ?? { kind: "history", id, isOpen: true })
                }
              >
                <View className="flex-row items-center justify-between gap-2">
                  <ArthanaIconBox
                    name={getExpenseSubcategoryIcon(id)}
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
      {sheet?.kind === "create" && (
        <CreateExpenseSubcategorySheet categoryId={categoryId} onDismissed={finishClose} />
      )}
      {history && (
        <ArthanaBottomSheet
          isOpen={history.isOpen}
          onOpenChange={(open) => {
            if (!open)
              setSheet((current) =>
                current?.kind === "history" && current.isOpen
                  ? { ...current, isOpen: false }
                  : current
              );
          }}
          onDismissed={finishClose}
          title={getLabel(history.id)}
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
