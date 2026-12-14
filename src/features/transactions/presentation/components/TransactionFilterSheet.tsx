import { useRef, useState, type ComponentRef, type ReactNode } from "react";
import { ScrollView, Text, View } from "react-native";
import { useTranslation } from "react-i18next";
import { useThemeColor } from "heroui-native/hooks";
import { ScrollShadow } from "heroui-native/scroll-shadow";
import { Switch } from "heroui-native/switch";
import { CATEGORY_DETAIL_MAP } from "@/features/dashboard/domain/categoryDetailConfig";
import { getPocketIcon } from "@/features/dashboard/domain/categoryPocket";
import { usePocketList } from "@/features/dashboard/presentation/hooks/useAllPockets";
import { usePocketPreviewStore } from "@/features/dashboard/presentation/store/pocketPreviewStore";
import {
  ArthanaBottomSheet,
  ArthanaSheetScrollView,
  ArthanaButton,
  ArthanaChip,
  ArthanaIcon,
  ArthanaSelect,
  Button,
  Chip,
  formatCalendarDate,
  type ArthanaIconName,
} from "@/shared/components/ui";
import { useResponsive } from "@/shared/hooks/useResponsive";
import {
  DEFAULT_TRANSACTION_FILTERS,
  filterTransactions,
  getExpenseCategoryForSubcategory,
  getTransactionPockets,
  selectTransactionKind,
  TRANSACTION_SHEET_TYPES,
  type ExpenseCategory,
  type TransactionFilters,
  type TransactionListItem,
  type TransactionPeriod,
} from "../../domain/transactionConfig";
import { MOCK_TRANSACTION_MONTHS } from "../../domain/transactionMocks";
import { useExpenseSubcategories } from "../hooks/useExpenseSubcategories";
import { ExpenseSubcategoryPicker } from "./ExpenseSubcategoryPicker";
import { TransactionDateRange } from "./TransactionDateRange";

function FilterSection({ label, children }: { label: string; children: ReactNode }) {
  return (
    <View className="gap-2 border-b border-border pb-4">
      <Text accessibilityRole="header" className="text-[15px] font-bold text-foreground">
        {label}
      </Text>
      {children}
    </View>
  );
}

function FilterToggle({
  label,
  selected,
  onSelectedChange,
}: {
  label: string;
  selected: boolean;
  onSelectedChange: (selected: boolean) => void;
}) {
  return (
    <View className="flex-row items-center justify-between gap-3 py-1">
      <Text className="flex-1 text-[15px] font-semibold text-foreground">{label}</Text>
      <Switch
        accessibilityLabel={label}
        isSelected={selected}
        onSelectedChange={onSelectedChange}
      />
    </View>
  );
}

function FilterChoiceChip({
  label,
  iconName,
  selected,
  onPress,
}: {
  label: string;
  iconName: ArthanaIconName;
  selected: boolean;
  onPress: () => void;
}) {
  const iconColor = useThemeColor(selected ? "accent-foreground" : "default-soft-foreground");
  return (
    <ArthanaChip
      variant={selected ? "primary" : "secondary"}
      color={selected ? "accent" : "default"}
      accessibilityRole="checkbox"
      accessibilityLabel={label}
      accessibilityState={{ checked: selected }}
      className="min-h-8 max-w-full gap-1.5 rounded-full"
      hitSlop={{ top: 6, bottom: 6 }}
      onPress={onPress}
    >
      <ArthanaIcon name={iconName} size={14} color={iconColor} />
      <Chip.Label className="shrink font-semibold">{label}</Chip.Label>
    </ArthanaChip>
  );
}

function toggleId<T extends string>(values: readonly T[], id: T): readonly T[] {
  return values.includes(id) ? values.filter((value) => value !== id) : [...values, id];
}

interface TransactionFilterSheetProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  initialFilter: TransactionFilters;
  onApply: (filters: TransactionFilters) => void;
  transactions: readonly TransactionListItem[];
  includePockets: boolean;
  query: string;
}

export function TransactionFilterSheet({
  isOpen,
  onOpenChange,
  initialFilter,
  onApply,
  transactions,
  includePockets,
  query,
}: TransactionFilterSheetProps) {
  const { t, i18n } = useTranslation();
  const { customSubcategories, getLabel } = useExpenseSubcategories();
  const { pockets: availablePockets } = usePocketList(isOpen && includePockets);
  const pocketEdits = usePocketPreviewStore((state) => state.edits);
  const language = i18n.resolvedLanguage ?? "id";
  const overlayColor = useThemeColor("overlay");
  const { isTabletLayout } = useResponsive();
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const [draft, setDraft] = useState(initialFilter);
  const [periodMenuOpen, setPeriodMenuOpen] = useState(false);
  const { period } = draft;
  const months = [
    ...new Set([...MOCK_TRANSACTION_MONTHS, ...transactions.map(({ date }) => date.slice(0, 7))]),
  ]
    .sort()
    .reverse();
  const periodOptions = [
    {
      value: "all",
      label: t("transactions.filters.all_dates"),
      period: { kind: "all" },
    },
    ...months.map((month) => ({
      value: month,
      label: formatCalendarDate(month, language, true),
      period: { kind: "month" as const, month },
    })),
    {
      value: "range",
      label: t("transactions.filters.range"),
      period: { kind: "range", from: "", to: "" },
    },
  ] satisfies { value: string; label: string; period: TransactionPeriod }[];
  const periodValue = period.kind === "month" ? period.month : period.kind;
  const valid = period.kind !== "range" || !!(period.from && period.to && period.from <= period.to);
  const count = filterTransactions(transactions, draft, query, includePockets, getLabel).length;
  const pockets = new Map(transactions.flatMap(getTransactionPockets));
  const pocketIcons = new Map(availablePockets.map(({ id, iconName }) => [id, iconName]));
  const showsExpenseFilters = draft.type === "all" || draft.type === "expense";
  const categories = [
    ...new Set(transactions.flatMap((tx) => (tx.categoryId ? [tx.categoryId] : []))),
  ];
  function toggleCategory(id: ExpenseCategory) {
    setDraft((current) => {
      const categoryIds = toggleId(current.categoryIds, id);
      const subcategoryIds = current.subcategoryIds.filter((subcategoryId) => {
        const categoryId = getExpenseCategoryForSubcategory(subcategoryId, customSubcategories);
        return categoryId !== null && categoryIds.includes(categoryId);
      });
      return { ...current, categoryIds, subcategoryIds };
    });
    setPeriodMenuOpen(false);
  }

  const form = (
    <View className="gap-4">
      <View className="gap-2 border-b border-border pb-4">
        <ArthanaSelect
          label={t("transactions.filters.period")}
          placeholder={t("transactions.filters.all_dates")}
          options={periodOptions}
          value={periodValue}
          onValueChange={(nextValue) => {
            const option = periodOptions.find(({ value }) => value === nextValue);
            if (option) {
              setDraft({ ...draft, period: option.period });
            }
          }}
          isOpen={periodMenuOpen}
          onOpenChange={setPeriodMenuOpen}
        />
        {period.kind === "range" && (
          <TransactionDateRange
            range={period}
            initialMonth={months[0]}
            onChange={(range) => setDraft({ ...draft, period: range })}
          />
        )}
      </View>
      {showsExpenseFilters && categories.length > 0 && (
        <FilterSection label={t("transactions.filters.category")}>
          <View className="flex-row flex-wrap gap-x-2 gap-y-3 py-1.5">
            {categories.map((id) => (
              <FilterChoiceChip
                key={id}
                label={t(`transactions.filters.categories.${id}`)}
                iconName={CATEGORY_DETAIL_MAP[id].iconName}
                selected={draft.categoryIds.includes(id)}
                onPress={() => toggleCategory(id)}
              />
            ))}
          </View>
        </FilterSection>
      )}
      {showsExpenseFilters && draft.categoryIds.length > 0 && (
        <FilterSection label={t("transactions.filters.expense_detail")}>
          <ExpenseSubcategoryPicker
            multiple
            layout="horizontal"
            categoryIds={draft.categoryIds}
            value={draft.subcategoryIds}
            onSelect={(id) => {
              setDraft((current) => ({
                ...current,
                subcategoryIds: toggleId(current.subcategoryIds, id),
              }));
            }}
          />
        </FilterSection>
      )}
      {includePockets && (
        <FilterSection label={t("transactions.filters.pocket")}>
          <View className="flex-row flex-wrap gap-x-2 gap-y-3 py-1.5">
            {[...pockets].map(([id, label]) => (
              <FilterChoiceChip
                key={id}
                label={label}
                iconName={getPocketIcon(id, pocketEdits[id]?.iconName ?? pocketIcons.get(id))}
                selected={draft.pocketIds.includes(id)}
                onPress={() => setDraft({ ...draft, pocketIds: toggleId(draft.pocketIds, id) })}
              />
            ))}
          </View>
        </FilterSection>
      )}
      {showsExpenseFilters && (
        <FilterToggle
          label={t("transactions.filters.impulsive_only")}
          selected={draft.impulsiveOnly}
          onSelectedChange={(impulsiveOnly) => setDraft({ ...draft, impulsiveOnly })}
        />
      )}
      <FilterSection label={t("transactions.filters.type")}>
        {TRANSACTION_SHEET_TYPES.map((type) => (
          <FilterToggle
            key={type}
            label={t(`transactions.summary.${type}`)}
            selected={draft.type === type}
            onSelectedChange={(selected) => {
              setPeriodMenuOpen(false);
              setDraft((current) => selectTransactionKind(current, selected ? type : "all"));
            }}
          />
        ))}
      </FilterSection>
    </View>
  );
  return (
    <ArthanaBottomSheet
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      title={t("transactions.filters.title")}
      closeLabel={t("transactions.filters.close")}
      scrollableRef={scrollRef}
      withSideSheetScrollShadow
      footer={
        <View className="flex-row items-stretch gap-2">
          <ArthanaButton
            variant="secondary"
            size="md"
            style={{ flex: 1 }}
            className="h-auto min-h-11 min-w-0 px-2 py-2"
            accessibilityLabel={t("transactions.filters.reset_a11y")}
            onPress={() => {
              setDraft((current) =>
                TRANSACTION_SHEET_TYPES.some((type) => type === current.type)
                  ? DEFAULT_TRANSACTION_FILTERS
                  : { ...DEFAULT_TRANSACTION_FILTERS, type: current.type }
              );
              setPeriodMenuOpen(false);
            }}
          >
            <Button.Label className="shrink text-center font-semibold text-default-foreground">
              {t("transactions.filters.reset")}
            </Button.Label>
          </ArthanaButton>
          <ArthanaButton
            size="md"
            style={{ flex: 3 }}
            className="h-auto min-h-11 min-w-0 px-2 py-2"
            isDisabled={!valid}
            onPress={() => {
              onApply(draft);
              onOpenChange(false);
            }}
          >
            <Button.Label className="shrink text-center font-semibold">
              {valid
                ? t("transactions.filters.show", { count })
                : t("transactions.filters.complete_range")}
            </Button.Label>
          </ArthanaButton>
        </View>
      }
    >
      {isTabletLayout ? (
        form
      ) : (
        <ScrollShadow className="shrink" color={overlayColor} size={36}>
          <ArthanaSheetScrollView
            ref={scrollRef}
            nestedScrollEnabled
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            className="shrink"
            contentContainerClassName="pb-1"
          >
            {form}
          </ArthanaSheetScrollView>
        </ScrollShadow>
      )}
    </ArthanaBottomSheet>
  );
}
