import { useLocalSearchParams } from "expo-router";
import { GoalDetailScreen } from "@/features/goals/presentation/screens/goal-detail-screen";

export default function GoalDetailRoute() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  return <GoalDetailScreen key={id} goalId={id} />;
}
