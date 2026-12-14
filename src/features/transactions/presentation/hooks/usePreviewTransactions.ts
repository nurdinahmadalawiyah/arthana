import { useMemo } from "react";
import { usePocketPreviewStore } from "@/features/dashboard/presentation/store/pocketPreviewStore";
import {
  compareTransactionDates,
  getRecordedTransactionItems,
} from "../../domain/transactionConfig";
import { DEMO_TRANSACTION_RECORDS } from "../../domain/transactionMocks";

export function usePreviewTransactions(language: string) {
  const edits = usePocketPreviewStore((state) => state.edits);
  const recorded = usePocketPreviewStore((state) => state.transactions);

  return useMemo(
    () =>
      getRecordedTransactionItems(
        [...recorded, ...DEMO_TRANSACTION_RECORDS],
        language,
        (id) => edits[id]?.name
      ).sort(compareTransactionDates),
    [edits, language, recorded]
  );
}
