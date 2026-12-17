import type { CategorySubPocket, PocketDetailEdits } from "../categoryDetailConfig";
import type { NewCategoryPocket } from "../categoryPocket";

export interface PocketRepository {
  listAllCategoryPockets(): Promise<CategorySubPocket[]>;
  listCategoryPockets(categoryId: string): Promise<CategorySubPocket[]>;
  getCategoryPocket(id: string): Promise<CategorySubPocket | null>;
  createCategoryPocket(pocket: NewCategoryPocket): Promise<string>;
  updateCategoryPocket(id: string, edits: PocketDetailEdits): Promise<void>;
}
