import { useLocalSearchParams } from "expo-router";
import { FinancialReportScreen } from "@/features/budget/presentation/screens/FinancialReportScreen";

export default function FinancialReportRoute() {
  const { month } = useLocalSearchParams<{ month?: string }>();
  return <FinancialReportScreen key={month} initialMonth={month} />;
}
