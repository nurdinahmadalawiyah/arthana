import type { PocketEntity } from "../../domain/entities/pocket-entity";

export type PocketModel = Omit<PocketEntity, "categoryIds" | "iconColor"> & {
  categoryIdsJson: string;
  iconColor: PocketEntity["iconColor"] | null;
};

export function toPocketEntity({
  categoryIdsJson,
  iconColor,
  ...pocket
}: PocketModel): PocketEntity {
  return {
    ...pocket,
    iconColor: iconColor ?? undefined,
    categoryIds: JSON.parse(categoryIdsJson) as string[],
  };
}
