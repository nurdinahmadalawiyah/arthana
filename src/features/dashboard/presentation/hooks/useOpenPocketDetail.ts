import { useRouter } from "expo-router";
import type { CategorySubPocket } from "../../domain/categoryDetailConfig";

export function useOpenPocketDetail() {
  const router = useRouter();

  return (pocket: CategorySubPocket, categoryId?: string) => {
    router.push({ pathname: "/pocket/[id]", params: { id: pocket.id, categoryId } });
  };
}
