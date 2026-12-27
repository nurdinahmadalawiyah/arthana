import { validatePocketDetails } from "../pocket-validation";
import type { PocketRepository } from "../repositories/pocket-repository";
import type { NewCategoryPocket } from "../pocket-config";

export function createPocketUseCases(repository: PocketRepository) {
  return {
    listAllCategoryPockets: () => repository.listAllCategoryPockets(),
    listCategoryPockets: (id: string) => repository.listCategoryPockets(id),
    getCategoryPocket: (id: string) => repository.getCategoryPocket(id),
    async createCategoryPocket(pocket: NewCategoryPocket, profileId?: string) {
      return repository.createCategoryPocket(validatePocketDetails(pocket), profileId);
    },
  };
}
