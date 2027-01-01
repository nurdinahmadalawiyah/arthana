import { Redirect, useLocalSearchParams } from "expo-router";
import { useTranslation } from "react-i18next";
import { usePreviewTransaction } from "@/features/transactions/presentation/hooks/usePreviewTransactions";
import { AddTransactionScreen } from "@/features/transactions/presentation/screens/AddTransactionScreen";
import { useFinanceStore } from "@/features/finance/presentation";

export default function AddTransactionRoute() {
  const { pocketId, mode, editId } = useLocalSearchParams<{
    pocketId?: string;
    mode?: string;
    editId?: string;
  }>();
  const { i18n } = useTranslation();
  const transaction = usePreviewTransaction(editId, i18n.resolvedLanguage ?? "id");
  const isArchivedContribution = useFinanceStore(
    (state) =>
      transaction?.type === "goal" &&
      Boolean(state.goals.find(({ id }) => id === transaction.goalId)?.archivedOn)
  );
  if (editId && !transaction) return <Redirect href="/(tabs)/transactions" />;
  if (editId && isArchivedContribution)
    return <Redirect href={{ pathname: "/transaction/[id]", params: { id: editId } }} />;
  return (
    <AddTransactionScreen
      key={editId ?? `${pocketId ?? ""}:${mode ?? ""}`}
      initialPocketId={transaction?.pocketId ?? pocketId}
      initialType={transaction?.type ?? (mode === "goal" ? "goal" : "expense")}
      transaction={transaction}
    />
  );
}
