import { ValidationException } from "@/core/errors";
import type { PocketRepository } from "../repositories/pocket-repository";
import type { NewCategoryPocket } from "../pocket-config";

function validateBalance(balance: number | null | undefined) {
  if (balance != null && (!Number.isSafeInteger(balance) || balance < 0)) {
    throw new ValidationException("invalid-pocket-balance");
  }
}

export function createPocketUseCases(repository: PocketRepository) {
  return {
    listAllCategoryPockets: () => repository.listAllCategoryPockets(),
    listCategoryPockets: (id: string) => repository.listCategoryPockets(id),
    getCategoryPocket: (id: string) => repository.getCategoryPocket(id),
    async createCategoryPocket(pocket: NewCategoryPocket) {
      validateBalance(pocket.balance);
      if (!pocket.name.trim() || !pocket.categoryIds.length)
        throw new ValidationException("invalid-pocket");
      return repository.createCategoryPocket(pocket);
    },
  };
}
