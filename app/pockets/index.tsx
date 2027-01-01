import { useLocalSearchParams } from "expo-router";
import { BUDGET_CATEGORY_KEYS } from "@/core/utils/budget-category-catalog";
import { AllPocketsScreen } from "@/features/pockets/presentation/screens/AllPocketsScreen";

export default function AllPocketsRoute() {
  const { categoryId, expanded } = useLocalSearchParams<{
    categoryId?: string | string[];
    expanded?: string | string[];
  }>();
  const category = BUDGET_CATEGORY_KEYS.find((key) => key === categoryId);
  return (
    <AllPocketsScreen
      key={category ?? "all"}
      categoryId={category}
      initiallyShowAll={expanded === "all"}
    />
  );
}
