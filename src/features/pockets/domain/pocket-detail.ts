import {
  compareTransactionDates,
  getTransactionPockets,
  type TransactionRecord,
} from "@/features/transactions/domain/transactionConfig";
import type { PocketEntity, PocketDetailData } from "./entities/pocket-entity";

export function getPocketDetail(
  pocketId: string | undefined,
  pockets: Readonly<Record<string, PocketEntity>>,
  records: readonly TransactionRecord[],
  categoryId?: string
): PocketDetailData | null {
  const pocket = pocketId ? pockets[pocketId] : undefined;
  if (!pocket) return null;
  const categoryIds = pocket.categoryIds ?? (categoryId ? [categoryId] : []);
  const transactions = records
    .filter((transaction) => getTransactionPockets(transaction).some(([id]) => id === pocketId))
    .sort(compareTransactionDates);

  return { pocket, categoryIds, transactions };
}
