import type { TransactionListItem } from "@/features/transactions/domain/transactionConfig";
import {
  getDemoPocketSummary,
  type CategorySubPocket,
  type PocketDetailData,
  type PocketDetailEdits,
} from "./categoryDetailConfig";

type SampleTransaction = readonly [
  pocketId: string,
  title: string,
  type: TransactionListItem["type"],
  amount: number,
  occurredAt: string,
  iconName: TransactionListItem["iconName"],
  isImpulsive?: boolean,
];

const SAMPLE_TRANSACTIONS: readonly SampleTransaction[] = [
  ["cash", "Jajan Dadakan", "expense", 27_000, "2026-12-06T16:00:00Z", "coffee", true],
  ["custom", "Beli Aksesori", "expense", 49_000, "2026-12-06T15:40:00Z", "shoppingBag", true],
  ["bank-seabank", "Promo Belanja", "expense", 50_000, "2026-12-06T15:00:00Z", "shoppingBag", true],
  [
    "ewallet-gopay",
    "Kopi Susu & Croissant",
    "expense",
    58_000,
    "2026-12-06T14:20:00Z",
    "coffee",
    true,
  ],
  ["custom", "Belanja Harian", "expense", 35_000, "2026-12-06T12:15:00Z", "cart"],
  ["ewallet-ovo", "Jajan Es Kopi", "expense", 28_000, "2026-12-06T11:10:00Z", "coffee", true],
  ["bank-bri", "Belanja Bulanan & Groceries", "expense", 425_000, "2026-12-06T10:05:00Z", "cart"],
  ["ewallet-shopee", "Top Up ShopeePay", "income", 300_000, "2026-12-06T09:30:00Z", "wallet"],
  ["ewallet-gopay", "Top Up GoPay", "income", 200_000, "2026-12-06T08:45:00Z", "wallet"],
  ["bank-bca", "Beli Baju Diskon", "expense", 125_000, "2026-12-05T17:20:00Z", "shoppingBag", true],
  ["bank-bca", "Belanja Kebutuhan Rumah", "expense", 180_000, "2026-12-05T15:35:00Z", "cart"],
  ["bank-seabank", "Belanja Bulanan", "expense", 200_000, "2026-12-05T14:30:00Z", "cart"],
  ["ewallet-shopee", "Belanja Sabun", "expense", 48_000, "2026-12-05T12:40:00Z", "cart"],
  ["custom", "Pemasukan", "income", 150_000, "2026-12-05T09:30:00Z", "wallet"],
  ["ewallet-gopay", "Bayar Parkir", "expense", 5_000, "2026-12-05T09:15:00Z", "card"],
  ["cash", "Uang Tunai Masuk", "income", 300_000, "2026-12-04T13:20:00Z", "cash"],
  ["bank-bca", "Transfer Masuk", "income", 500_000, "2026-12-04T11:00:00Z", "wallet"],
  ["ewallet-ovo", "Ongkos Perjalanan", "expense", 32_000, "2026-12-04T08:15:00Z", "card"],
  ["ewallet-ovo", "Top Up OVO", "income", 100_000, "2026-12-03T13:00:00Z", "wallet"],
  ["bank-bri", "Beli Earphone", "expense", 149_000, "2026-12-02T19:25:00Z", "shoppingBag", true],
  ["bank-bri", "Gaji Bulanan", "income", 8_500_000, "2026-12-01T09:00:00Z", "wallet"],
  ["bank-seabank", "Transfer Masuk", "income", 1_000_000, "2026-12-01T08:00:00Z", "wallet"],
  [
    "ewallet-shopee",
    "Checkout Flash Sale 12.12",
    "expense",
    215_000,
    "2026-11-30T21:45:00Z",
    "shoppingBag",
    true,
  ],
  ["cash", "Listrik & Internet Kos", "expense", 350_000, "2026-11-29T16:10:00Z", "bolt"],
];

export function getPocketDetailMock(
  pocketId: string | undefined,
  language: string,
  preview?: CategorySubPocket,
  categoryId?: string,
  edits?: PocketDetailEdits
): PocketDetailData | null {
  if (!pocketId) return null;

  const summary = preview
    ? { pocket: preview, categoryIds: preview.categoryIds ?? (categoryId ? [categoryId] : []) }
    : getDemoPocketSummary(pocketId);
  if (!summary) return null;

  const { categoryIds = summary.categoryIds, ...pocketEdits } = edits ?? {};
  const pocket = { ...summary.pocket, ...pocketEdits };
  const sampleId = preview ? "custom" : pocketId;
  const dateFormat = new Intl.DateTimeFormat(language, {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
  const transactions = SAMPLE_TRANSACTIONS.filter(([id]) => id === sampleId).map(
    ([, title, type, amount, occurredAt, iconName, isImpulsive = false]) => ({
      id: `${pocketId}-${occurredAt}`,
      title,
      type,
      amount,
      pocketLabel: pocket.name,
      dateGroupLabel: dateFormat.format(new Date(occurredAt)),
      timeLabel: occurredAt.slice(11, 16),
      isImpulsive,
      iconName,
    })
  );

  return { ...summary, pocket, categoryIds, transactions };
}
