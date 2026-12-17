import type { PocketRepository } from "../repositories/pocket-repository";
import type { NewCategoryPocket } from "../categoryPocket";
import type { PocketDetailEdits } from "../categoryDetailConfig";

function validateBalance(balance: number | null | undefined) {
  if (balance != null && (!Number.isSafeInteger(balance) || balance < 0)) {
    throw new RangeError("Pocket balance must be a non-negative integer.");
  }
}

export function createPocketUseCases(repository: PocketRepository) {
  return {
    listAllCategoryPockets: () => repository.listAllCategoryPockets(),
    listCategoryPockets: (id: string) => repository.listCategoryPockets(id),
    getCategoryPocket: (id: string) => repository.getCategoryPocket(id),
    async createCategoryPocket(pocket: NewCategoryPocket) {
      validateBalance(pocket.balance);
      if (!pocket.name.trim() || !pocket.categoryIds.length) throw new Error("Invalid pocket.");
      return repository.createCategoryPocket(pocket);
    },
    async updateCategoryPocket(id: string, edits: PocketDetailEdits) {
      validateBalance(edits.balance);
      if (edits.name !== undefined && !edits.name.trim()) throw new Error("Invalid pocket name.");
      if (edits.categoryIds && !edits.categoryIds.length)
        throw new Error("A pocket requires at least one category.");
      return repository.updateCategoryPocket(id, edits);
    },
  };
}
