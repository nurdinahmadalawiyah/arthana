import type { ArthanaIconName } from "@/shared/components/icons";
import type { TransactionListItem } from "@/features/transactions/domain/transactionConfig";
import type { PocketIcon, PocketIconColor, PocketType } from "./categoryPocket";

export interface CategorySubPocket {
  id: string;
  name: string;
  fundingSource?: string | null;
  type?: PocketType | null;
  balance?: number | null;
  reservedSavings?: number;
  iconName?: PocketIcon | null;
  iconColor?: PocketIconColor;
  categoryIds?: readonly string[];
  spent: number;
  allocated: number;
}

export interface PocketDetailData {
  pocket: CategorySubPocket;
  categoryIds: readonly string[];
  transactions: readonly TransactionListItem[];
}

export type PocketDetailEdits = Partial<
  Pick<
    CategorySubPocket,
    "name" | "type" | "iconName" | "iconColor" | "balance" | "reservedSavings"
  > & {
    categoryIds: readonly string[];
  }
>;

export interface CategoryWeeklyBar {
  label: string;
  amount: number;
}

export function getTotalPocketBalance(
  pockets: readonly CategorySubPocket[],
  edits: Readonly<Record<string, PocketDetailEdits>>
): number | null {
  let total = 0;
  for (const pocket of pockets) {
    const balance = edits[pocket.id]?.balance ?? pocket.balance;
    if (balance == null) return null;
    total += balance;
  }
  return total;
}

export interface CategoryDetailData {
  id: string;
  titleKey: string;
  iconName: ArthanaIconName;
  allocatedAmount: number;
  spentAmount: number;
  dailyAverage: number;
  impulsiveCount: number;
  weeklyTrend: readonly CategoryWeeklyBar[];
  subPockets: readonly CategorySubPocket[];
  transactions: readonly TransactionListItem[];
}

export const CATEGORY_DETAIL_MAP: Record<string, CategoryDetailData> = {
  "essential-needs": {
    id: "essential-needs",
    titleKey: "dashboard.pockets.categories.needs",
    iconName: "transactionsOutline",
    allocatedAmount: 4_000_000,
    spentAmount: 2_800_000,
    dailyAverage: 140_000,
    impulsiveCount: 0,
    weeklyTrend: [
      { label: "M1", amount: 650_000 },
      { label: "M2", amount: 780_000 },
      { label: "M3", amount: 720_000 },
      { label: "M4", amount: 650_000 },
    ],
    subPockets: [
      { id: "bank-bri", name: "Bank BRI", spent: 1_250_000, allocated: 1_800_000 },
      { id: "bank-bca", name: "Bank BCA", spent: 600_000, allocated: 700_000 },
      { id: "ewallet-gopay", name: "GoPay", spent: 420_000, allocated: 600_000 },
      { id: "ewallet-ovo", name: "OVO", spent: 180_000, allocated: 400_000 },
      { id: "cash", name: "Cash", spent: 350_000, allocated: 500_000 },
    ],
    transactions: [
      {
        id: "cat-tx-1",
        pocketId: "bank-bri",
        date: "2026-12-06",
        categoryId: "essential-needs",
        title: "Belanja Bulanan & Groceries",
        pocketLabel: "BRI",
        timeLabel: "10:05",
        dateGroupLabel: "Hari ini",
        amount: 425_000,
        type: "expense",
        isImpulsive: false,
        iconName: "cart",
      },
      {
        id: "cat-tx-2",
        pocketId: "cash",
        date: "2026-11-29",
        categoryId: "essential-needs",
        title: "Listrik & Internet Kos",
        pocketLabel: "Cash",
        timeLabel: "16:10",
        dateGroupLabel: "29 Nov",
        amount: 350_000,
        type: "expense",
        isImpulsive: false,
        iconName: "bolt",
      },
    ],
  },
  "lifestyle-wants": {
    id: "lifestyle-wants",
    titleKey: "dashboard.pockets.categories.lifestyle",
    iconName: "shoppingBag",
    allocatedAmount: 2_400_000,
    spentAmount: 1_250_000,
    dailyAverage: 62_500,
    impulsiveCount: 2,
    weeklyTrend: [
      { label: "M1", amount: 280_000 },
      { label: "M2", amount: 410_000 },
      { label: "M3", amount: 340_000 },
      { label: "M4", amount: 220_000 },
    ],
    subPockets: [
      { id: "ewallet-gopay", name: "GoPay", spent: 450_000, allocated: 700_000 },
      { id: "ewallet-shopee", name: "ShopeePay", spent: 300_000, allocated: 500_000 },
      { id: "bank-bca", name: "Bank BCA", spent: 250_000, allocated: 500_000 },
      { id: "bank-bri", name: "Bank BRI", spent: 100_000, allocated: 300_000 },
      { id: "cash", name: "Cash", spent: 150_000, allocated: 400_000 },
    ],
    transactions: [
      {
        id: "cat-tx-3",
        pocketId: "ewallet-gopay",
        date: "2026-12-06",
        categoryId: "lifestyle-wants",
        title: "Kopi Susu & Croissant",
        pocketLabel: "GoPay",
        timeLabel: "14:20",
        dateGroupLabel: "Hari ini",
        amount: 58_000,
        type: "expense",
        isImpulsive: true,
        iconName: "coffee",
      },
      {
        id: "cat-tx-4",
        pocketId: "ewallet-shopee",
        date: "2026-11-30",
        categoryId: "lifestyle-wants",
        title: "Checkout Flash Sale 12.12",
        pocketLabel: "ShopeePay",
        timeLabel: "21:45",
        dateGroupLabel: "30 Nov",
        amount: 215_000,
        type: "expense",
        isImpulsive: true,
        iconName: "shoppingBag",
      },
    ],
  },
  "saving-investing": {
    id: "saving-investing",
    titleKey: "dashboard.pockets.categories.saving",
    iconName: "trendingUp",
    allocatedAmount: 2_000_000,
    spentAmount: 1_600_000,
    dailyAverage: 80_000,
    impulsiveCount: 0,
    weeklyTrend: [
      { label: "M1", amount: 400_000 },
      { label: "M2", amount: 400_000 },
      { label: "M3", amount: 400_000 },
      { label: "M4", amount: 400_000 },
    ],
    subPockets: [
      { id: "bank-bca", name: "Bank BCA", spent: 800_000, allocated: 1_000_000 },
      { id: "bank-bri", name: "Bank BRI", spent: 400_000, allocated: 500_000 },
      { id: "ewallet-gopay", name: "GoPay", spent: 250_000, allocated: 300_000 },
      { id: "cash", name: "Cash", spent: 150_000, allocated: 200_000 },
    ],
    transactions: [
      {
        id: "cat-tx-5",
        pocketId: "bank-bri",
        date: "2026-12-01",
        categoryId: null,
        title: "Top Up Dana Darurat",
        pocketLabel: "BRI",
        timeLabel: "09:15",
        dateGroupLabel: "1 Des",
        amount: 1_000_000,
        type: "income",
        isImpulsive: false,
        iconName: "wallet",
      },
    ],
  },
};

export function getCategoryDetailById(id?: string): CategoryDetailData {
  if (id && Object.hasOwn(CATEGORY_DETAIL_MAP, id)) {
    return CATEGORY_DETAIL_MAP[id];
  }
  return CATEGORY_DETAIL_MAP["essential-needs"];
}

const DEMO_POCKET_BALANCES: Readonly<Record<string, number | undefined>> = {
  "bank-bri": 1_800_000,
  "bank-bca": 1_450_000,
  "ewallet-gopay": 500_000,
  "ewallet-ovo": 300_000,
  "ewallet-shopee": 400_000,
  cash: 450_000,
};

const DEMO_STANDALONE_POCKETS: readonly CategorySubPocket[] = [
  {
    id: "bank-seabank",
    name: "SeaBank",
    type: "bank",
    iconName: "bank",
    iconColor: "orange",
    balance: 750_000,
    spent: 250_000,
    allocated: 0,
  },
];

export function getDemoPocketSummary(id: string): Omit<PocketDetailData, "transactions"> | null {
  const memberships = Object.values(CATEGORY_DETAIL_MAP).flatMap((category) => {
    const pocket = category.subPockets.find((item) => item.id === id);
    return pocket ? [{ categoryId: category.id, pocket }] : [];
  });
  const match = memberships[0];
  if (!match) {
    const pocket = DEMO_STANDALONE_POCKETS.find((item) => item.id === id);
    return pocket ? { pocket, categoryIds: [] } : null;
  }

  const { pocket } = match;
  const type = pocket.id === "cash" ? "cash" : pocket.id.startsWith("bank-") ? "bank" : "ewallet";
  return {
    pocket: {
      ...pocket,
      type,
      balance: DEMO_POCKET_BALANCES[id] ?? pocket.balance,
      reservedSavings: CATEGORY_DETAIL_MAP["saving-investing"].subPockets.find(
        (item) => item.id === id
      )?.spent,
      spent: memberships.reduce((total, { pocket }) => total + pocket.spent, 0),
    },
    categoryIds: memberships.map(({ categoryId }) => categoryId),
  };
}

export function listDemoPockets(): CategorySubPocket[] {
  const ids = new Set(
    Object.values(CATEGORY_DETAIL_MAP).flatMap(({ subPockets }) => subPockets.map(({ id }) => id))
  );

  const assignedPockets = Array.from(ids).flatMap((id) => {
    const summary = getDemoPocketSummary(id);
    return summary ? [{ ...summary.pocket, categoryIds: summary.categoryIds }] : [];
  });
  return [...assignedPockets, ...DEMO_STANDALONE_POCKETS];
}
