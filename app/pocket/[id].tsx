import { useLocalSearchParams } from "expo-router";
import type { JSX } from "react";
import { PocketDetailScreen } from "@/features/dashboard/presentation/screens/PocketDetailScreen";

export default function PocketDetailRoute(): JSX.Element {
  const { id, categoryId } = useLocalSearchParams<{ id?: string; categoryId?: string }>();
  return <PocketDetailScreen key={id} pocketId={id} categoryId={categoryId} />;
}
