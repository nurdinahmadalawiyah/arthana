import { useLocalSearchParams } from "expo-router";
import { AddTransactionScreen } from "@/features/transactions/presentation/screens/AddTransactionScreen";

export default function AddTransactionRoute() {
  const { pocketId } = useLocalSearchParams<{ pocketId?: string }>();
  return <AddTransactionScreen key={pocketId} initialPocketId={pocketId} />;
}
