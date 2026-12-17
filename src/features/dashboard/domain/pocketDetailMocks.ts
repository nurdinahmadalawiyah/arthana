import {
  compareTransactionDates,
  getRecordedTransactionItems,
  getTransactionPockets,
  type TransactionRecord,
} from "@/features/transactions/domain/transactionConfig";
import {
  type CategorySubPocket,
  type PocketDetailData,
  type PocketDetailEdits,
} from "./categoryDetailConfig";

export function getPocketDetailMock(
  pocketId: string | undefined,
  language: string,
  preview?: CategorySubPocket,
  categoryId?: string,
  edits: Readonly<Record<string, PocketDetailEdits>> = {},
  records: readonly TransactionRecord[] = []
): PocketDetailData | null {
  if (!pocketId) return null;

  const summary = preview
    ? { pocket: preview, categoryIds: preview.categoryIds ?? (categoryId ? [categoryId] : []) }
    : null;
  if (!summary) return null;

  const { categoryIds = summary.categoryIds, ...pocketEdits } = edits[pocketId] ?? {};
  const pocket = { ...summary.pocket, ...pocketEdits };
  const transactions = getRecordedTransactionItems(
    records.filter((transaction) =>
      getTransactionPockets(transaction).some(([id]) => id === pocketId)
    ),
    language,
    (id) => (id === pocketId ? pocket.name : edits[id]?.name)
  ).sort(compareTransactionDates);

  return { ...summary, pocket, categoryIds, transactions };
}
