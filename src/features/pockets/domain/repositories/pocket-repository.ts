import type { PocketEntity } from "../entities/pocket-entity";
import type { NewCategoryPocket } from "../pocket-config";

export interface PocketRepository {
  listAllCategoryPockets(): Promise<PocketEntity[]>;
  listCategoryPockets(categoryId: string): Promise<PocketEntity[]>;
  getCategoryPocket(id: string): Promise<PocketEntity | null>;
  createCategoryPocket(pocket: NewCategoryPocket, profileId?: string): Promise<string>;
}
