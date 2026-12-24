import { useRouter } from "expo-router";
import type { PocketEntity } from "../../domain/entities/pocket-entity";

export function useOpenPocketDetail() {
  const router = useRouter();

  return (pocket: PocketEntity, categoryId?: string) => {
    router.push({ pathname: "/pocket/[id]", params: { id: pocket.id, categoryId } });
  };
}
