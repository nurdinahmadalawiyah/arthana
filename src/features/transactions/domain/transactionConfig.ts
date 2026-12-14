import type { ArthanaIconName } from "@/shared/components/icons";

export const TRANSACTION_TYPES = ["expense", "income", "transfer", "goal"] as const;
export type TransactionType = (typeof TRANSACTION_TYPES)[number];
export type TransactionKind = "all" | TransactionType;
export const TRANSACTION_SHEET_TYPES = [
  "transfer",
  "goal",
] as const satisfies readonly TransactionType[];
export const EXPENSE_CATEGORIES = ["essential-needs", "lifestyle-wants"] as const;
export type ExpenseCategory = (typeof EXPENSE_CATEGORIES)[number];
export const EXPENSE_SUBCATEGORIES = {
  "food-and-drinks": "essential-needs",
  transportation: "essential-needs",
  groceries: "essential-needs",
  bills: "essential-needs",
  health: "essential-needs",
  "other-needs": "essential-needs",
  "dining-and-coffee": "lifestyle-wants",
  entertainment: "lifestyle-wants",
  shopping: "lifestyle-wants",
  subscriptions: "lifestyle-wants",
  "other-lifestyle": "lifestyle-wants",
} as const satisfies Record<string, ExpenseCategory>;
export type BuiltinExpenseSubcategory = keyof typeof EXPENSE_SUBCATEGORIES;
export type CustomExpenseSubcategoryId = `custom-expense-${number}`;
export type SelectableExpenseSubcategory = BuiltinExpenseSubcategory | CustomExpenseSubcategoryId;
export type ExpenseSubcategory = SelectableExpenseSubcategory | "other";

export const DEFAULT_EXPENSE_SUBCATEGORY_ICON = "grid";
export const CUSTOM_EXPENSE_SUBCATEGORY_ICONS = [
  DEFAULT_EXPENSE_SUBCATEGORY_ICON,
  "restaurant",
  "coffee",
  "cart",
  "shoppingBag",
  "bus",
  "medkit",
  "documentText",
  "bolt",
  "headset",
  "gift",
  "homeOutline",
  "globe",
  "refresh",
] as const satisfies readonly ArthanaIconName[];
export type CustomExpenseSubcategoryIcon = (typeof CUSTOM_EXPENSE_SUBCATEGORY_ICONS)[number];

export interface CustomExpenseSubcategory {
  id: CustomExpenseSubcategoryId;
  categoryId: ExpenseCategory;
  name: string;
  iconName: CustomExpenseSubcategoryIcon;
}

export type CustomExpenseSubcategories = Partial<
  Record<CustomExpenseSubcategoryId, CustomExpenseSubcategory>
>;

export const EXPENSE_SUBCATEGORY_NAME_LIMIT = 40;

export function isCustomExpenseSubcategoryIcon(
  value: string | null
): value is CustomExpenseSubcategoryIcon {
  return CUSTOM_EXPENSE_SUBCATEGORY_ICONS.some((icon) => icon === value);
}

export function getExpenseSubcategoryNameKey(name: string) {
  return name.normalize("NFKC").trim().replace(/\s+/g, " ").toLowerCase();
}

export function isBuiltinExpenseSubcategory(value: string): value is BuiltinExpenseSubcategory {
  return Object.hasOwn(EXPENSE_SUBCATEGORIES, value);
}

const builtinSubcategoryIds = Object.keys(EXPENSE_SUBCATEGORIES).filter(
  isBuiltinExpenseSubcategory
);

export function getExpenseSubcategories(
  categoryId: ExpenseCategory,
  customSubcategories: CustomExpenseSubcategories
): SelectableExpenseSubcategory[] {
  const builtin = builtinSubcategoryIds.filter((id) => EXPENSE_SUBCATEGORIES[id] === categoryId);
  const custom = Object.values(customSubcategories).flatMap((subcategory) =>
    subcategory?.categoryId === categoryId ? [subcategory.id] : []
  );
  return [...builtin, ...custom];
}

export function getExpenseCategoryForSubcategory(
  id: SelectableExpenseSubcategory,
  customSubcategories: CustomExpenseSubcategories
): ExpenseCategory | null {
  return isBuiltinExpenseSubcategory(id)
    ? EXPENSE_SUBCATEGORIES[id]
    : (customSubcategories[id]?.categoryId ?? null);
}

export type TransactionPeriod =
  { kind: "all" } | { kind: "month"; month: string } | { kind: "range"; from: string; to: string };

export interface TransactionFilters {
  type: TransactionKind;
  period: TransactionPeriod;
  categoryIds: readonly ExpenseCategory[];
  subcategoryIds: readonly SelectableExpenseSubcategory[];
  pocketIds: readonly string[];
  impulsiveOnly: boolean;
}

export const DEFAULT_TRANSACTION_FILTERS: TransactionFilters = {
  type: "all",
  period: { kind: "all" },
  categoryIds: [],
  subcategoryIds: [],
  pocketIds: [],
  impulsiveOnly: false,
};

export function selectTransactionKind(
  filters: TransactionFilters,
  type: TransactionKind
): TransactionFilters {
  return type !== "expense" && type !== "all"
    ? { ...filters, type, categoryIds: [], subcategoryIds: [], impulsiveOnly: false }
    : { ...filters, type };
}

interface TransactionFields {
  title: string;
  note?: string;
  amount: number;
  pocketId: string;
  pocketLabel: string;
  date: string;
  timeLabel: string;
  iconName: ArthanaIconName;
}

export type CashflowTransaction = TransactionFields & {
  type: "income" | "expense";
  categoryId: ExpenseCategory | null;
  subcategoryId?: ExpenseSubcategory;
  isImpulsive: boolean;
};

export type CashflowDraft = TransactionFields &
  (
    | { type: "expense"; subcategoryId: SelectableExpenseSubcategory; isImpulsive: boolean }
    | { type: "income"; isImpulsive: false }
  );

export type TransferTransaction = TransactionFields & {
  type: "transfer";
  categoryId: null;
  isImpulsive: false;
  destinationPocketId: string;
  destinationPocketLabel: string;
};

export type GoalContributionTransaction = TransactionFields & {
  type: "goal";
  goalId: string;
  goalName: string;
  categoryId: null;
  isImpulsive: false;
};

export type RecordedTransaction =
  CashflowTransaction | TransferTransaction | GoalContributionTransaction;
export type TransactionRecord = RecordedTransaction & { id: string };
export type TransactionListItem = TransactionRecord & { dateGroupLabel: string };

export interface TransactionDateGroup {
  dateGroupLabel: string;
  items: TransactionListItem[];
}

export function getTransactionPockets(transaction: RecordedTransaction): [string, string][] {
  const source: [string, string] = [transaction.pocketId, transaction.pocketLabel];
  return transaction.type === "transfer"
    ? [source, [transaction.destinationPocketId, transaction.destinationPocketLabel]]
    : [source];
}

export function getTransactionExpenseSubcategoryId(
  transaction: RecordedTransaction
): SelectableExpenseSubcategory | undefined {
  if (transaction.type !== "expense" || !transaction.categoryId) return undefined;

  const { categoryId, subcategoryId } = transaction;
  if (subcategoryId === "other") {
    return categoryId === "essential-needs" ? "other-needs" : "other-lifestyle";
  }
  if (subcategoryId === "food-and-drinks" && categoryId === "lifestyle-wants") {
    return "dining-and-coffee";
  }
  return subcategoryId;
}

export function getRecordedTransactionItems(
  records: readonly TransactionRecord[],
  language: string,
  getPocketName?: (id: string) => string | undefined
): TransactionListItem[] {
  const dateFormat = new Intl.DateTimeFormat(language, {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
  return records.map((record) => {
    const item = {
      ...record,
      pocketLabel: getPocketName?.(record.pocketId) ?? record.pocketLabel,
      dateGroupLabel: dateFormat.format(new Date(`${record.date}T00:00:00Z`)),
    };
    return item.type === "transfer"
      ? {
          ...item,
          destinationPocketLabel:
            getPocketName?.(item.destinationPocketId) ?? item.destinationPocketLabel,
        }
      : item;
  });
}

export function compareTransactionDates(a: TransactionListItem, b: TransactionListItem) {
  return b.date.localeCompare(a.date) || b.timeLabel.localeCompare(a.timeLabel);
}

export function filterTransactions(
  transactions: readonly TransactionListItem[],
  { type, period, categoryIds, subcategoryIds, pocketIds, impulsiveOnly }: TransactionFilters,
  query = "",
  searchPocketNames = false,
  getSubcategoryLabel?: (id: ExpenseSubcategory) => string
): readonly TransactionListItem[] {
  const term = query.trim().toLowerCase();
  const hasSubcategoryFilter = categoryIds.length > 0 && subcategoryIds.length > 0;
  return transactions.filter((tx) => {
    const pockets = getTransactionPockets(tx);
    const subcategoryId = hasSubcategoryFilter ? getTransactionExpenseSubcategoryId(tx) : undefined;
    return (
      (type === "all" || tx.type === type) &&
      (period.kind !== "month" || tx.date.startsWith(period.month)) &&
      (period.kind !== "range" || (period.from <= tx.date && tx.date <= period.to)) &&
      (!categoryIds.length || (tx.categoryId !== null && categoryIds.includes(tx.categoryId))) &&
      (!hasSubcategoryFilter ||
        (subcategoryId !== undefined && subcategoryIds.includes(subcategoryId))) &&
      (!pocketIds.length || pockets.some(([id]) => pocketIds.includes(id))) &&
      (!impulsiveOnly || (tx.type === "expense" && tx.isImpulsive)) &&
      (!term ||
        tx.title.toLowerCase().includes(term) ||
        (tx.type === "goal" && tx.goalName.toLowerCase().includes(term)) ||
        (tx.type === "expense" &&
          tx.subcategoryId &&
          getSubcategoryLabel?.(tx.subcategoryId).toLowerCase().includes(term)) ||
        (searchPocketNames && pockets.some(([, name]) => name.toLowerCase().includes(term))))
    );
  });
}

export function groupTransactionsByDate(
  transactions: readonly TransactionListItem[]
): TransactionDateGroup[] {
  const groups = new Map<string, TransactionListItem[]>();
  for (const tx of transactions) {
    const existing = groups.get(tx.dateGroupLabel);
    if (existing) {
      existing.push(tx);
    } else {
      groups.set(tx.dateGroupLabel, [tx]);
    }
  }
  return Array.from(groups.entries()).map(([dateGroupLabel, items]) => ({
    dateGroupLabel,
    items,
  }));
}
