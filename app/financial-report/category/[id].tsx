import { Redirect, useLocalSearchParams } from "expo-router";
import { FinancialReportScreen } from "@/features/budget/presentation/screens/FinancialReportScreen";
import { EXPENSE_CATEGORIES } from "@/features/transactions/domain/transactionConfig";

export default function ReportCategoryRoute() {
  const { id, month } = useLocalSearchParams<{ id: string; month?: string }>();
  const categoryId = EXPENSE_CATEGORIES.find((category) => category === id);
  if (!categoryId) return <Redirect href={{ pathname: "/financial-report", params: { month } }} />;
  return <FinancialReportScreen key={month} initialMonth={month} categoryId={categoryId} />;
}
