import { useRef, useState, type ComponentRef, type ReactNode } from "react";
import { ScrollView, Text, View } from "react-native";
import { useTranslation } from "react-i18next";
import { useThemeColor } from "heroui-native/hooks";
import { ScrollShadow } from "heroui-native/scroll-shadow";
import { Switch } from "heroui-native/switch";
import {
  ArthanaBottomSheet,
  ArthanaButton,
  ArthanaChip,
  ArthanaSelect,
  Button,
  Chip,
  formatCalendarDate,
} from "@/shared/components/ui";
import { useResponsive } from "@/shared/hooks/useResponsive";
import {
  DEFAULT_TRANSACTION_FILTERS,
  filterTransactions,
  getTransactionPockets,
  type TransactionFilters,
  type TransactionListItem,
  type TransactionPeriod,
} from "../../domain/transactionConfig";
import { MOCK_TRANSACTION_MONTHS } from "../../domain/transactionMocks";
import { useExpenseSubcategories } from "../hooks/useExpenseSubcategories";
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

function FilterChoiceChip({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <ArthanaChip
      variant={selected ? "primary" : "secondary"}
      color={selected ? "accent" : "default"}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: selected }}
      className="min-h-8 max-w-full rounded-full"
      hitSlop={{ top: 6, bottom: 6 }}
      onPress={onPress}
    >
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
  const { getLabel } = useExpenseSubcategories();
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
  const showsExpenseFilters = draft.type === "all" || draft.type === "expense";
  const categories = [
    ...new Set(transactions.flatMap((tx) => (tx.categoryId ? [tx.categoryId] : []))),
  ];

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
                selected={draft.categoryIds.includes(id)}
                onPress={() => setDraft({ ...draft, categoryIds: toggleId(draft.categoryIds, id) })}
              />
            ))}
          </View>
        </FilterSection>
      )}
      {includePockets && (
        <FilterSection label={t("transactions.filters.pocket")}>
          <View className="flex-row flex-wrap gap-x-2 gap-y-3 py-1.5">
            {[...pockets].map(([id, label]) => (
              <FilterChoiceChip
                key={id}
                label={label}
                selected={draft.pocketIds.includes(id)}
                onPress={() => setDraft({ ...draft, pocketIds: toggleId(draft.pocketIds, id) })}
              />
            ))}
          </View>
        </FilterSection>
      )}
      {showsExpenseFilters && (
        <View className="flex-row items-center justify-between gap-3 py-1">
          <Text className="flex-1 text-[15px] font-semibold text-foreground">
            {t("transactions.filters.impulsive_only")}
          </Text>
          <Switch
            accessibilityLabel={t("transactions.filters.impulsive_only")}
            isSelected={draft.impulsiveOnly}
            onSelectedChange={(impulsiveOnly) => setDraft({ ...draft, impulsiveOnly })}
          />
        </View>
      )}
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
              setDraft({ ...DEFAULT_TRANSACTION_FILTERS, type: draft.type });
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
          <ScrollView
            ref={scrollRef}
            nestedScrollEnabled
            keyboardShouldPersistTaps="handled"
            className="shrink"
            contentContainerClassName="pb-1"
          >
            {form}
          </ScrollView>
        </ScrollShadow>
      )}
    </ArthanaBottomSheet>
  );
}
