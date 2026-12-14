import { useLocalSearchParams } from "expo-router";
import { TransactionDetailScreen } from "@/features/transactions/presentation/screens/TransactionDetailScreen";

export default function TransactionDetailRoute() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  return <TransactionDetailScreen transactionId={id} />;
}
