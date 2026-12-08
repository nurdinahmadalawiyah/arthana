import type { ExpenseCategory, TransactionListItem } from "./transactionConfig";

type SampleTransaction = readonly [
  pocketId: string,
  title: string,
  classification: "income" | ExpenseCategory,
  amount: number,
  occurredAt: string,
  iconName: TransactionListItem["iconName"],
  isImpulsive?: boolean,
];

const SAMPLE_TRANSACTIONS: readonly SampleTransaction[] = [
  ["cash", "Jajan Dadakan", "lifestyle-wants", 27_000, "2026-12-06T16:00:00Z", "coffee", true],
  [
    "custom",
    "Beli Aksesori",
    "lifestyle-wants",
    49_000,
    "2026-12-06T15:40:00Z",
    "shoppingBag",
    true,
  ],
  [
    "bank-seabank",
    "Promo Belanja",
    "lifestyle-wants",
    50_000,
    "2026-12-06T15:00:00Z",
    "shoppingBag",
    true,
  ],
  [
    "ewallet-gopay",
    "Kopi Susu & Croissant",
    "lifestyle-wants",
    58_000,
    "2026-12-06T14:20:00Z",
    "coffee",
    true,
  ],
  ["custom", "Belanja Harian", "essential-needs", 35_000, "2026-12-06T12:15:00Z", "cart"],
  [
    "ewallet-ovo",
    "Jajan Es Kopi",
    "lifestyle-wants",
    28_000,
    "2026-12-06T11:10:00Z",
    "coffee",
    true,
  ],
  [
    "bank-bri",
    "Belanja Bulanan & Groceries",
    "essential-needs",
    425_000,
    "2026-12-06T10:05:00Z",
    "cart",
  ],
  ["ewallet-shopee", "Top Up ShopeePay", "income", 300_000, "2026-12-06T09:30:00Z", "wallet"],
  ["ewallet-gopay", "Top Up GoPay", "income", 200_000, "2026-12-06T08:45:00Z", "wallet"],
  [
    "bank-bca",
    "Beli Baju Diskon",
    "lifestyle-wants",
    125_000,
    "2026-12-05T17:20:00Z",
    "shoppingBag",
    true,
  ],
  [
    "bank-bca",
    "Belanja Kebutuhan Rumah",
    "essential-needs",
    180_000,
    "2026-12-05T15:35:00Z",
    "cart",
  ],
  ["bank-seabank", "Belanja Bulanan", "essential-needs", 200_000, "2026-12-05T14:30:00Z", "cart"],
  ["ewallet-shopee", "Belanja Sabun", "essential-needs", 48_000, "2026-12-05T12:40:00Z", "cart"],
  ["custom", "Pemasukan", "income", 150_000, "2026-12-05T09:30:00Z", "wallet"],
  ["ewallet-gopay", "Bayar Parkir", "essential-needs", 5_000, "2026-12-05T09:15:00Z", "card"],
  ["cash", "Uang Tunai Masuk", "income", 300_000, "2026-12-04T13:20:00Z", "cash"],
  ["bank-bca", "Transfer Masuk", "income", 500_000, "2026-12-04T11:00:00Z", "wallet"],
  ["ewallet-ovo", "Ongkos Perjalanan", "essential-needs", 32_000, "2026-12-04T08:15:00Z", "card"],
  ["ewallet-ovo", "Top Up OVO", "income", 100_000, "2026-12-03T13:00:00Z", "wallet"],
  [
    "bank-bri",
    "Beli Earphone",
    "lifestyle-wants",
    149_000,
    "2026-12-02T19:25:00Z",
    "shoppingBag",
    true,
  ],
  ["bank-bri", "Gaji Bulanan", "income", 8_500_000, "2026-12-01T09:00:00Z", "wallet"],
  ["bank-seabank", "Transfer Masuk", "income", 1_000_000, "2026-12-01T08:00:00Z", "wallet"],
  [
    "ewallet-shopee",
    "Checkout Flash Sale 12.12",
    "lifestyle-wants",
    215_000,
    "2026-11-30T21:45:00Z",
    "shoppingBag",
    true,
  ],
  ["cash", "Listrik & Internet Kos", "essential-needs", 350_000, "2026-11-29T16:10:00Z", "bolt"],
];

export const MOCK_TRANSACTION_MONTHS = [
  ...new Set(SAMPLE_TRANSACTIONS.map((sample) => sample[4].slice(0, 7))),
]
  .sort()
  .reverse();

export function getMockTransactions(
  pockets: readonly { id: string; name: string }[],
  language: string
): TransactionListItem[] {
  const dateFormat = new Intl.DateTimeFormat(language, {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
  return pockets
    .flatMap((pocket) => {
      const sampleId = pocket.id.startsWith("custom-") ? "custom" : pocket.id;
      return SAMPLE_TRANSACTIONS.filter(([id]) => id === sampleId).map<TransactionListItem>(
        ([, title, classification, amount, occurredAt, iconName, isImpulsive = false]) => ({
          id: `${pocket.id}-${occurredAt}`,
          title,
          type: classification === "income" ? "income" : "expense",
          categoryId: classification === "income" ? null : classification,
          amount,
          pocketId: pocket.id,
          pocketLabel: pocket.name,
          date: occurredAt.slice(0, 10),
          timeLabel: occurredAt.slice(11, 16),
          dateGroupLabel: dateFormat.format(new Date(occurredAt)),
          iconName,
          isImpulsive,
        })
      );
    })
    .sort((a, b) => b.date.localeCompare(a.date) || b.timeLabel.localeCompare(a.timeLabel));
}
