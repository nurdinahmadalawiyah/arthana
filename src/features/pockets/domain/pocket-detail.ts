import {
  compareTransactionDates,
  getRecordedTransactionItems,
  getTransactionPockets,
  type TransactionRecord,
} from "@/features/transactions/domain/transactionConfig";
import type { PocketEntity, PocketDetailData } from "./entities/pocket-entity";

export function getPocketDetail(
  pocketId: string | undefined,
  language: string,
  preview?: PocketEntity,
  categoryId?: string,
  pockets: Readonly<Record<string, PocketEntity>> = {},
  records: readonly TransactionRecord[] = []
): PocketDetailData | null {
  if (!pocketId) return null;

  const summary = preview
    ? { pocket: preview, categoryIds: preview.categoryIds ?? (categoryId ? [categoryId] : []) }
    : null;
  if (!summary) return null;

  const pocket = pockets[pocketId] ?? summary.pocket;
  const categoryIds = pocket.categoryIds ?? summary.categoryIds;
  const transactions = getRecordedTransactionItems(
    records.filter((transaction) =>
      getTransactionPockets(transaction).some(([id]) => id === pocketId)
    ),
    language,
    (id) => (id === pocketId ? pocket.name : pockets[id]?.name)
  ).sort(compareTransactionDates);

  return { ...summary, pocket, categoryIds, transactions };
}
