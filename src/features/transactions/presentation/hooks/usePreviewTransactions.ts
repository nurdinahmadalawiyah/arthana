import { getRecordedTransactionItems } from "../models/transaction-list-model";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useFinanceStore } from "@/features/finance/presentation";
import { compareTransactionDates, type TransactionRecord } from "../../domain/transactionConfig";

export function usePreviewTransactions(language: string) {
  const pockets = useFinanceStore((state) => state.pockets);
  const recorded = usePreviewTransactionRecords();

  return useMemo(
    () =>
      getRecordedTransactionItems(recorded, language, (id) => pockets[id]?.name).sort(
        compareTransactionDates
      ),
    [pockets, language, recorded]
  );
}

export function usePreviewTransaction(id: string | undefined, language: string) {
  const recorded = usePreviewTransactionRecords();
  const pockets = useFinanceStore((state) => state.pockets);

  if (!id) return undefined;

  const record = recorded.find((transaction) => transaction.id === id);

  if (record) {
    return getRecordedTransactionItems(
      [record],
      language,
      (pocketId) => pockets[pocketId]?.name
    )[0];
  }

  return undefined;
}

export function usePreviewTransactionRecords() {
  const { t } = useTranslation();
  const recorded = useFinanceStore((state) => state.transactions);
  const goals = useFinanceStore((state) => state.goals);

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
