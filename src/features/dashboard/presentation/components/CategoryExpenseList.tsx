import { useCallback, useMemo, useRef, useState, type ComponentRef } from "react";
import { Pressable, ScrollView, Text, View, useWindowDimensions } from "react-native";
import { useTranslation } from "react-i18next";
import { useThemeColor } from "heroui-native/hooks";
import { ScrollShadow } from "heroui-native/scroll-shadow";
import { formatRupiahDisplay } from "@/core/utils/currency";
import {
  DEFAULT_TRANSACTION_FILTERS,
  getExpenseCategoryForSubcategory,
  getExpenseSubcategoryNameKey,
  getExpenseSubcategories,
  getTransactionExpenseSubcategoryId,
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
  ArthanaSheetScrollView,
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

const SUBCATEGORY_CARD_CLASS =
  "min-h-14 flex-1 flex-row items-center gap-2 rounded-xl border border-border bg-surface px-2 py-1.5 active:opacity-80";

const PREVIEW_SUBCATEGORIES = {
  "essential-needs": [{ id: "Pendidikan", en: "Education" }],
  "lifestyle-wants": [
    { id: "Hobi", en: "Hobbies" },
    { id: "Liburan", en: "Travel" },
  ],
} satisfies Record<ExpenseCategory, { id: string; en: string }[]>;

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
  const overlayColor = useThemeColor("overlay");
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const [sheet, setSheet] = useState<ExpenseSheet | null>(null);
  const history = sheet?.kind === "history" ? sheet : null;
  const finishClose = useCallback(() => setSheet(null), [setSheet]);
  const monthLabel = formatCalendarDate(month, language, true);
  const currencyPrefix = t("transactions.currency_prefix");
  const addCategoryLabel = t("dashboard.create_expense_category.title");

  const expenseSummaries = useMemo(() => {
    const summaries = new Map<SelectableExpenseSubcategory, ExpenseSummary>();
    for (const transaction of transactions) {
      if (
        transaction.type !== "expense" ||
        transaction.categoryId !== categoryId ||
        !transaction.date.startsWith(`${month}-`)
      )
        continue;

      const subcategoryId = getTransactionExpenseSubcategoryId(transaction);
      if (
        !subcategoryId ||
        getExpenseCategoryForSubcategory(subcategoryId, customSubcategories) !== categoryId
      )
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

  const cards = subcategories.map((id) => ({
    key: id,
    label: getLabel(id),
    total: expenseSummaries.get(id)?.total ?? 0,
    icon: getExpenseSubcategoryIcon(id),
    onPress: () => setSheet((current) => current ?? { kind: "history", id, isOpen: true }),
  }));
  const previewCards = __DEV__
    ? PREVIEW_SUBCATEGORIES[categoryId]
        .map((labels) => (language.startsWith("id") ? labels.id : labels.en))
        .filter((label) =>
          cards.every(
            (card) =>
              getExpenseSubcategoryNameKey(card.label) !== getExpenseSubcategoryNameKey(label)
          )
        )
        .slice(0, Math.max(0, 7 - cards.length))
        .map((label) => ({
          key: `preview-${label}`,
          label,
          total: 0,
          icon: "grid" as const,
          onPress: undefined,
        }))
    : [];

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
        {[...cards, ...previewCards].map(({ key, label, total, icon, onPress }) => {
          const amount = formatRupiahDisplay(total, currencyPrefix);
          return (
            <View key={key} className="px-1 pb-1.5" style={{ width: tileWidth }}>
              <Pressable
                accessibilityRole={onPress ? "button" : undefined}
                accessibilityLabel={label}
                accessibilityValue={{ text: amount }}
                className={SUBCATEGORY_CARD_CLASS}
                onPress={onPress}
              >
                <ArthanaIconBox name={icon} size={13} className="h-6 w-6 shrink-0 rounded-lg" />
                <View className="min-w-0 flex-1">
                  <Text className="text-xs font-medium leading-4 text-foreground">{label}</Text>
                  <Text className="text-sm font-bold leading-5 tabular-nums text-foreground">
                    {amount}
                  </Text>
                </View>
              </Pressable>
            </View>
          );
        })}
        <View className="px-1 pb-1.5" style={{ width: tileWidth }}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={addCategoryLabel}
            className={`${SUBCATEGORY_CARD_CLASS} border-dashed`}
            onPress={() => setSheet((current) => current ?? { kind: "create" })}
          >
            <ArthanaIconBox name="add" size={13} className="h-6 w-6 shrink-0 rounded-lg" />
            <Text className="min-w-0 flex-1 text-xs font-medium leading-4 text-foreground">
              {addCategoryLabel}
            </Text>
          </Pressable>
        </View>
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
              <ArthanaSheetScrollView
                ref={scrollRef}
                nestedScrollEnabled
                showsVerticalScrollIndicator={false}
                className="shrink"
              >
                {historyContent}
              </ArthanaSheetScrollView>
            </ScrollShadow>
          )}
        </ArthanaBottomSheet>
      )}
    </View>
  );
}
