import { useMemo } from "react";
import { listDemoPockets } from "@/features/dashboard/domain/categoryDetailConfig";
import { usePocketPreviewStore } from "@/features/dashboard/presentation/store/pocketPreviewStore";
import {
  compareTransactionDates,
  getRecordedTransactionItems,
} from "../../domain/transactionConfig";
import { getMockTransactions } from "../../domain/transactionMocks";

const demoPockets = listDemoPockets();

export function usePreviewTransactions(language: string) {
  const edits = usePocketPreviewStore((state) => state.edits);
  const recorded = usePocketPreviewStore((state) => state.transactions);

  return useMemo(() => {
    const pockets = demoPockets.map(({ id, name }) => ({ id, name: edits[id]?.name ?? name }));
    const added = getRecordedTransactionItems(recorded, language, (id) => edits[id]?.name);
    return [...added, ...getMockTransactions(pockets, language)].sort(compareTransactionDates);
  }, [edits, language, recorded]);
}
