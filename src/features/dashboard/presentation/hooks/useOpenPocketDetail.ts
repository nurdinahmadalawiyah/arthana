import { useRouter } from "expo-router";
import type { CategorySubPocket } from "../../domain/categoryDetailConfig";
import { usePocketPreviewStore } from "../store/pocketPreviewStore";

export function useOpenPocketDetail() {
  const router = useRouter();

  return (pocket: CategorySubPocket, categoryId?: string) => {
    if (pocket.id.startsWith("custom-")) usePocketPreviewStore.getState().showPocket(pocket);
    router.push({ pathname: "/pocket/[id]", params: { id: pocket.id, categoryId } });
  };
}
