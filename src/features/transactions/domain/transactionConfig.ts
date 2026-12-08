import type { ArthanaIconName } from "@/shared/components/icons";

export type TransactionType = "income" | "expense";
export type TransactionFilterType = "all" | "expense" | "income" | "impulsive";

export interface TransactionListItem {
  id: string;
  title: string;
  type: TransactionType;
  amount: number;
  pocketLabel: string;
  dateGroupLabel: string;
  timeLabel: string;
  isImpulsive: boolean;
  iconName: ArthanaIconName;
}

export interface TransactionDateGroup {
  dateGroupLabel: string;
  items: TransactionListItem[];
}

export const TRANSACTION_FILTERS: readonly TransactionFilterType[] = [
  "all",
  "expense",
  "income",
  "impulsive",
] as const;

export const MOCK_TRANSACTIONS: readonly TransactionListItem[] = [
  {
    id: "tx-1",
    title: "Kopi Susu & Croissant",
    type: "expense",
    amount: 58000,
    pocketLabel: "GoPay",
    dateGroupLabel: "Hari ini",
    timeLabel: "14:20",
    isImpulsive: true,
    iconName: "coffee",
  },
  {
    id: "tx-2",
    title: "Belanja Bulanan & Groceries",
    type: "expense",
    amount: 425000,
    pocketLabel: "BRI",
    dateGroupLabel: "Hari ini",
    timeLabel: "10:05",
    isImpulsive: false,
    iconName: "cart",
  },
  {
    id: "tx-3",
    title: "Gaji Bulanan",
    type: "income",
    amount: 8500000,
    pocketLabel: "BRI",
    dateGroupLabel: "1 Des",
    timeLabel: "09:00",
    isImpulsive: false,
    iconName: "wallet",
  },
  {
    id: "tx-4",
    title: "Checkout Flash Sale 12.12",
    type: "expense",
    amount: 215000,
    pocketLabel: "ShopeePay",
    dateGroupLabel: "30 Nov",
    timeLabel: "21:45",
    isImpulsive: true,
    iconName: "shoppingBag",
  },
  {
    id: "tx-5",
    title: "Listrik & Internet Kos",
    type: "expense",
    amount: 350000,
    pocketLabel: "Cash",
    dateGroupLabel: "29 Nov",
    timeLabel: "16:10",
    isImpulsive: false,
    iconName: "bolt",
  },
];

export function filterTransactions(
  transactions: readonly TransactionListItem[],
  filter: TransactionFilterType,
  query = "",
  searchPocketNames = false
): readonly TransactionListItem[] {
  const term = query.trim().toLowerCase();
  if (filter === "all" && !term) return transactions;
  return transactions.filter(({ type, isImpulsive, title, pocketLabel }) => {
    const matchesFilter =
      filter === "all" || filter === type || (filter === "impulsive" && isImpulsive);
    const matchesQuery =
      !term ||
      title.toLowerCase().includes(term) ||
      (searchPocketNames && pocketLabel.toLowerCase().includes(term));
    return matchesFilter && matchesQuery;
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
