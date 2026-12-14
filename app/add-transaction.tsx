import { Redirect, useLocalSearchParams } from "expo-router";
import { useTranslation } from "react-i18next";
import { usePreviewTransaction } from "@/features/transactions/presentation/hooks/usePreviewTransactions";
import { AddTransactionScreen } from "@/features/transactions/presentation/screens/AddTransactionScreen";

export default function AddTransactionRoute() {
  const { pocketId, mode, editId } = useLocalSearchParams<{
    pocketId?: string;
    mode?: string;
    editId?: string;
  }>();
  const { i18n } = useTranslation();
  const transaction = usePreviewTransaction(editId, i18n.resolvedLanguage ?? "id");
  if (editId && !transaction) return <Redirect href="/(tabs)/transactions" />;
  return (
    <AddTransactionScreen
      key={editId ?? `${pocketId ?? ""}:${mode ?? ""}`}
      initialPocketId={transaction?.pocketId ?? pocketId}
      initialType={transaction?.type ?? (mode === "goal" ? "goal" : "expense")}
      transaction={transaction}
    />
  );
}
