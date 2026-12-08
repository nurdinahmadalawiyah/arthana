import { getMockTransactions } from "@/features/transactions/domain/transactionMocks";
import {
  getDemoPocketSummary,
  type CategorySubPocket,
  type PocketDetailData,
  type PocketDetailEdits,
} from "./categoryDetailConfig";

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
  const transactions = getMockTransactions([pocket], language);

  return { ...summary, pocket, categoryIds, transactions };
}
