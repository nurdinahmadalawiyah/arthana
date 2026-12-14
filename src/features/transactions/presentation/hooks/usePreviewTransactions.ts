import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { usePocketPreviewStore } from "@/features/dashboard/presentation/store/pocketPreviewStore";
import {
  compareTransactionDates,
  getRecordedTransactionItems,
  type TransactionRecord,
} from "../../domain/transactionConfig";
import { getPreviewSampleRecords } from "../../domain/transactionMocks";

export function usePreviewTransactions(language: string) {
  const edits = usePocketPreviewStore((state) => state.edits);
  const sampleChanges = usePocketPreviewStore((state) => state.sampleChanges);
  const recorded = usePreviewTransactionRecords();

  return useMemo(
    () =>
      getRecordedTransactionItems(
        [...recorded, ...getPreviewSampleRecords(sampleChanges)],
        language,
        (id) => edits[id]?.name
      ).sort(compareTransactionDates),
    [edits, language, recorded, sampleChanges]
  );
}

export function usePreviewTransaction(id: string | undefined, language: string) {
  const recorded = usePreviewTransactionRecords();
  const edits = usePocketPreviewStore((state) => state.edits);
  const pockets = usePocketPreviewStore((state) => state.pockets);
  const sampleChanges = usePocketPreviewStore((state) => state.sampleChanges);

  if (!id) return undefined;

  const record =
    recorded.find((transaction) => transaction.id === id) ??
    getPreviewSampleRecords(sampleChanges, Object.values(pockets)).find(
      (transaction) => transaction.id === id
    );

  if (record) {
    return getRecordedTransactionItems([record], language, (pocketId) => edits[pocketId]?.name)[0];
  }

  return undefined;
}

export function usePreviewTransactionRecords() {
  const { t } = useTranslation();
  const recorded = usePocketPreviewStore((state) => state.transactions);
  const goals = usePocketPreviewStore((state) => state.goals);

  return useMemo(() => {
    const contributions = goals.flatMap((goal) => {
      const name = goal.name || t(`goals.samples.${goal.id}`);
      return goal.contributions.flatMap(
        ({ id, pocket, amount, date, timeLabel, note }): TransactionRecord[] =>
          pocket
            ? [
                {
                  id,
                  type: "goal",
                  goalId: goal.id,
                  goalName: name,
                  title: note || name,
                  note,
                  amount,
                  date,
                  timeLabel: timeLabel ?? "",
                  pocketId: pocket.id,
                  pocketLabel: pocket.name,
                  iconName: goal.icon,
                  categoryId: null,
                  isImpulsive: false,
                },
              ]
            : []
      );
    });
    return [...recorded, ...contributions];
  }, [goals, recorded, t]);
}
