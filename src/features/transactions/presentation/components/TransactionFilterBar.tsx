import { useSheetSession } from "@/shared/hooks/useSheetSession";
import { type TransactionListItem } from "@/features/transactions/presentation/models/transaction-list-model";
import { formatCalendarDate } from "@/core/utils/date";
import { Keyboard, Text, View } from "react-native";
import { useTranslation } from "react-i18next";
import { useThemeColor } from "heroui-native/hooks";
import { ArthanaIconButton, ArthanaChip, ArthanaIcon, ArthanaTab } from "@/shared/components/ui";
import {
  getTransactionPockets,
  selectTransactionKind,
  TRANSACTION_SHEET_TYPES,
  type TransactionFilters,
} from "../../domain/transactionConfig";
import { useExpenseSubcategories } from "../hooks/useExpenseSubcategories";
import { useTransactionFilterBudgetMethod } from "../hooks/useTransactionFilterBudgetMethod";
import { getExpenseCategoryLabelKey } from "../utils/expense-category-label";
import { TransactionFilterSheet } from "./TransactionFilterSheet";

export interface TransactionFilterBarProps {
  transactions: readonly TransactionListItem[];
  selectedFilter: TransactionFilters;
  onSelectFilter: (filter: TransactionFilters) => void;
  layout?: "stacked" | "inline";
  includePockets?: boolean;
  query?: string;
}

export function TransactionFilterBar({
  transactions,
  selectedFilter,
  onSelectFilter,
  layout = "stacked",
  includePockets = false,
  query = "",
}: TransactionFilterBarProps) {
  const { t, i18n } = useTranslation();
  const language = i18n.resolvedLanguage ?? "id";
  const { getLabel } = useExpenseSubcategories();
  const [foreground, accentForeground] = useThemeColor(["foreground", "accent-foreground"]);
  const { session: sheet, open: openSheet, onOpenChange } = useSheetSession<Record<never, never>>();
  const { type, period, categoryIds, subcategoryIds, pocketIds, impulsiveOnly } = selectedFilter;
  const budgetMethod = useTransactionFilterBudgetMethod(period);
  const chips: { key: string; label: string; clear: () => void }[] = [];
  if (TRANSACTION_SHEET_TYPES.some((value) => value === type)) {
    chips.push({
      key: "type",
      label: t(`transactions.summary.${type}`),
      clear: () => onSelectFilter(selectTransactionKind(selectedFilter, "all")),
    });
  }
  if (period.kind !== "all") {
    chips.push({
      key: "period",
      label:
        period.kind === "month"
          ? formatCalendarDate(period.month, language, true)
          : `${formatCalendarDate(period.from, language)} – ${formatCalendarDate(period.to, language)}`,
      clear: () => onSelectFilter({ ...selectedFilter, period: { kind: "all" } }),
    });
  }
  if (categoryIds.length) {
    chips.push({
      key: "category",
      label:
        categoryIds.length === 1
          ? t(getExpenseCategoryLabelKey(categoryIds[0], budgetMethod))
          : t("transactions.filters.category_count", { count: categoryIds.length }),
      clear: () => onSelectFilter({ ...selectedFilter, categoryIds: [], subcategoryIds: [] }),
    });
  }
  if (categoryIds.length && subcategoryIds.length) {
    chips.push({
      key: "subcategory",
      label:
        subcategoryIds.length === 1
          ? getLabel(subcategoryIds[0])
          : t("transactions.filters.expense_detail_count", { count: subcategoryIds.length }),
      clear: () => onSelectFilter({ ...selectedFilter, subcategoryIds: [] }),
    });
  }
  if (includePockets && pocketIds.length) {
    const pocket =
      pocketIds.length === 1
        ? transactions.flatMap(getTransactionPockets).find(([id]) => id === pocketIds[0])
        : undefined;
    chips.push({
      key: "pocket",
      label: pocket?.[1] ?? t("transactions.filters.pocket_count", { count: pocketIds.length }),
      clear: () => onSelectFilter({ ...selectedFilter, pocketIds: [] }),
    });
  }
  if (impulsiveOnly) {
    chips.push({
      key: "impulsive",
      label: t("transactions.filters.impulsive"),
      clear: () => onSelectFilter({ ...selectedFilter, impulsiveOnly: false }),
    });
  }
  const buttonLabel = chips.length
    ? t("transactions.filters.active_count", { count: chips.length })
    : t("transactions.filters.button");
  const isInline = layout === "inline";
  const typeTabs = (
    <ArthanaTab
      accessibilityLabel={t("transactions.filters.type")}
      items={(["all", "expense", "income"] as const).map((value) => ({
        value,
        label: t(`transactions.filters.${value}`),
      }))}
      value={type}
      onValueChange={(type) => onSelectFilter(selectTransactionKind(selectedFilter, type))}
      triggerClassName={isInline ? "min-h-8 flex-auto" : undefined}
    />
  );

  return (
    <View className="w-full gap-2">
      <View className="min-h-11 flex-row items-center gap-3">
        {isInline ? (
          <View className="min-w-0 flex-1">{typeTabs}</View>
        ) : (
          <Text
            accessibilityRole="header"
            className="flex-1 text-lg font-bold tracking-tight text-foreground"
          >
            {t("dashboard.pocket_detail.history")}
          </Text>
        )}
        <ArthanaIconButton
          icon={chips.length ? "filter" : "filterOutline"}
          iconSize={16}
          iconColor={foreground}
          size="sm"
          className="shrink-0"
          hitSlop={{ top: 4, bottom: 4, left: 8, right: 8 }}
          accessibilityLabel={buttonLabel}
          onPress={() => {
            Keyboard.dismiss();
            openSheet({});
          }}
        />
      </View>
      {!isInline && typeTabs}
      {chips.length > 0 && (
        <View className="flex-row flex-wrap gap-x-1.5 gap-y-3 py-1.5">
          {chips.map(({ key, label, clear }) => (
            <ArthanaChip
              key={key}
              variant="primary"
              color="accent"
              accessibilityRole="button"
              accessibilityLabel={t("transactions.filters.remove", { label })}
              onPress={clear}
              className="min-h-8 max-w-full gap-1.5 rounded-full"
              hitSlop={{ top: 6, bottom: 6 }}
            >
              <ArthanaChip.Label className="shrink font-semibold">{label}</ArthanaChip.Label>
              <ArthanaIcon name="close" size={14} color={accentForeground} />
            </ArthanaChip>
          ))}
        </View>
      )}
      {sheet && (
        <TransactionFilterSheet
          key={sheet.key}
          isOpen={sheet.isOpen}
          onOpenChange={onOpenChange}
          initialFilter={selectedFilter}
          onApply={onSelectFilter}
          transactions={transactions}
          includePockets={includePockets}
          query={query}
        />
      )}
    </View>
  );
}
