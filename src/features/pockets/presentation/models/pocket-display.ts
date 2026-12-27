import { formatRupiahDisplay } from "@/core/utils/currency";
import type { PocketEntity } from "../../domain/entities/pocket-entity";

export function getPocketDisplay(pocket: PocketEntity, prefix: string, unknownBalance: string) {
  return {
    name: pocket.name,
    amount: pocket.balance == null ? unknownBalance : formatRupiahDisplay(pocket.balance, prefix),
  };
}
