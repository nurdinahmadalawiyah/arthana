import { useLocalSearchParams } from "expo-router";
import type { JSX } from "react";
import { CategoryDetailScreen } from "@/features/dashboard/presentation/screens/CategoryDetailScreen";

export default function CategoryDetailRoute(): JSX.Element {
  const { id } = useLocalSearchParams<{ id?: string }>();
  return <CategoryDetailScreen key={id} categoryId={id} />;
}
