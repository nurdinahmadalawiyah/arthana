import { useCallback, useRef, useState, type ComponentRef } from "react";
import { ScrollView, Text, View, useWindowDimensions } from "react-native";
import { useTranslation } from "react-i18next";
import { useThemeColor } from "heroui-native/hooks";
import { ScrollShadow } from "heroui-native/scroll-shadow";
import { formatRupiahDisplay } from "@/core/utils/currency";
import {
  DEFAULT_TRANSACTION_FILTERS,
  getExpenseSubcategoryNameKey,
  getExpenseSubcategories,
  type CustomExpenseSubcategories,
  type ExpenseCategory,
  type SelectableExpenseSubcategory,
} from "@/features/transactions/domain/transactionConfig";
import { ExpenseSubcategoryCard } from "@/features/transactions/presentation/components/ExpenseSubcategoryCard";
import { TransactionHistoryList } from "@/features/transactions/presentation/components/TransactionHistoryList";
import { getExpenseSubcategoryIcon } from "@/features/transactions/presentation/expenseSubcategoryIcons";
import {
  ArthanaBottomSheet,
  ArthanaSheetScrollView,
  ArthanaSectionHeader,
  formatCalendarDate,
} from "@/shared/components/ui";
import { useResponsive } from "@/shared/hooks/useResponsive";
import type { ExpenseSummary } from "../../domain/categoryExpenseBreakdown";
import { CreateExpenseSubcategorySheet } from "./CreateExpenseSubcategorySheet";

type ExpenseSheet =
  | { kind: "create" }
  | {
      kind: "history";
      id: SelectableExpenseSubcategory;
      isOpen: boolean;
    };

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
  customSubcategories,
  getLabel,
  expenseSummaries,
}: {
  categoryId: ExpenseCategory;
  month: string;
  customSubcategories: CustomExpenseSubcategories;
  getLabel: (id: SelectableExpenseSubcategory) => string;
  expenseSummaries: ReadonlyMap<SelectableExpenseSubcategory, ExpenseSummary>;
}) {
  const { t, i18n } = useTranslation();
  const language = i18n.resolvedLanguage ?? "id";
  const subcategories = getExpenseSubcategories(categoryId, customSubcategories);
  const { isTabletLayout } = useResponsive();
  const { width, fontScale } = useWindowDimensions();
  const tileWidth = width < 320 || fontScale >= 1.6 ? "100%" : "50%";
  const overlayColor = useThemeColor("overlay");
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const afterHistoryDismiss = useRef<() => void>(undefined);
  const [sheet, setSheet] = useState<ExpenseSheet | null>(null);
  const history = sheet?.kind === "history" ? sheet : null;
  const finishClose = useCallback(() => setSheet(null), [setSheet]);
  const closeHistory = () => {
    setSheet((current) =>
      current?.kind === "history" && current.isOpen ? { ...current, isOpen: false } : current
    );
  };
  const finishHistoryClose = useCallback(() => {
    finishClose();
    const open = afterHistoryDismiss.current;
    afterHistoryDismiss.current = undefined;
    open?.();
  }, [finishClose]);
  const monthLabel = formatCalendarDate(month, language, true);
  const currencyPrefix = t("transactions.currency_prefix");
  const addCategoryLabel = t("dashboard.create_expense_category.title");

  const cards = subcategories.map((id) => ({
    key: id,
    label: getLabel(id),
    total: expenseSummaries.get(id)?.total ?? 0,
    icon: getExpenseSubcategoryIcon(id, customSubcategories),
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
          beforeOpenTransaction={(open) => {
            if (afterHistoryDismiss.current) return;
            afterHistoryDismiss.current = open;
            closeHistory();
          }}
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
              <ExpenseSubcategoryCard
                label={label}
                icon={icon}
                amount={amount}
                variant="detail"
                onPress={onPress}
              />
            </View>
          );
        })}
        <View className="px-1 pb-1.5" style={{ width: tileWidth }}>
          <ExpenseSubcategoryCard
            label={addCategoryLabel}
            icon="add"
            dashed
            variant="detail"
            onPress={() => setSheet((current) => current ?? { kind: "create" })}
          />
        </View>
      </View>
      {sheet?.kind === "create" && (
        <CreateExpenseSubcategorySheet categoryId={categoryId} onDismissed={finishClose} />
      )}
      {history && (
        <ArthanaBottomSheet
          isOpen={history.isOpen}
          onOpenChange={(open) => {
            if (!open) closeHistory();
          }}
          onDismissed={finishHistoryClose}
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
