import type { TransactionRecord } from "../../domain/transactionConfig";

export type TransactionListItem = TransactionRecord & { dateGroupLabel: string };

export interface TransactionDateGroup {
  dateGroupLabel: string;
  items: TransactionListItem[];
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

export function groupTransactionsByDate(
  transactions: readonly TransactionListItem[]
): TransactionDateGroup[] {
  const groups = new Map<string, TransactionListItem[]>();
  for (const tx of transactions) {
    const existing = groups.get(tx.date);
    if (existing) {
      existing.push(tx);
    } else {
      groups.set(tx.date, [tx]);
    }
  }
  return Array.from(groups.entries()).map(([, items]) => ({
    dateGroupLabel: items[0].dateGroupLabel,
    items,
  }));
}
