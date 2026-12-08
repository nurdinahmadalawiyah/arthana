import type { ArthanaIconName } from "@/shared/components/icons";

export type TransactionType = "income" | "expense";
export type TransactionKind = "all" | TransactionType;
export type ExpenseCategory = "essential-needs" | "lifestyle-wants";
export type TransactionPeriod =
  { kind: "all" } | { kind: "month"; month: string } | { kind: "range"; from: string; to: string };

export interface TransactionFilters {
  type: TransactionKind;
  period: TransactionPeriod;
  categoryIds: readonly ExpenseCategory[];
  pocketIds: readonly string[];
  impulsiveOnly: boolean;
}

export const DEFAULT_TRANSACTION_FILTERS: TransactionFilters = {
  type: "all",
  period: { kind: "all" },
  categoryIds: [],
  pocketIds: [],
  impulsiveOnly: false,
};

export function selectTransactionKind(
  filters: TransactionFilters,
  type: TransactionKind
): TransactionFilters {
  return type === "income"
    ? { ...filters, type, categoryIds: [], impulsiveOnly: false }
    : { ...filters, type };
}

export interface TransactionListItem {
  id: string;
  title: string;
  type: TransactionType;
  amount: number;
  pocketId: string;
  pocketLabel: string;
  date: string;
  categoryId: ExpenseCategory | null;
  dateGroupLabel: string;
  timeLabel: string;
  isImpulsive: boolean;
  iconName: ArthanaIconName;
}

export interface TransactionDateGroup {
  dateGroupLabel: string;
  items: TransactionListItem[];
}

export function filterTransactions(
  transactions: readonly TransactionListItem[],
  { type, period, categoryIds, pocketIds, impulsiveOnly }: TransactionFilters,
  query = "",
  searchPocketNames = false
): readonly TransactionListItem[] {
  const term = query.trim().toLowerCase();
  return transactions.filter(
    (tx) =>
      (type === "all" || tx.type === type) &&
      (period.kind !== "month" || tx.date.startsWith(period.month)) &&
      (period.kind !== "range" || (period.from <= tx.date && tx.date <= period.to)) &&
      (!categoryIds.length || (tx.categoryId !== null && categoryIds.includes(tx.categoryId))) &&
      (!pocketIds.length || pocketIds.includes(tx.pocketId)) &&
      (!impulsiveOnly || (tx.type === "expense" && tx.isImpulsive)) &&
      (!term ||
        tx.title.toLowerCase().includes(term) ||
        (searchPocketNames && tx.pocketLabel.toLowerCase().includes(term)))
  );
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
