import type { CategorySubPocket } from "../../domain/categoryDetailConfig";

export type PocketRow = Omit<CategorySubPocket, "categoryIds" | "iconColor"> & {
  categoryIdsJson: string;
  iconColor: CategorySubPocket["iconColor"] | null;
};
