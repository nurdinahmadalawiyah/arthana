import { DatabaseException } from "@/core/errors";
import { decodePocketId } from "@/core/storage/pocket-id";
import {
  POCKET_TYPES,
  POCKET_ICONS,
  POCKET_ICON_COLORS,
  type PocketType,
  type PocketIcon,
  type PocketIconColor,
} from "../../domain/pocket-config";
import { normalizePocketIconHex } from "../../domain/pocket-icon-color";
import { isPocketIconImageBase64 } from "../../domain/pocket-icon-image";
import type { PocketEntity } from "../../domain/entities/pocket-entity";

export interface PocketModel {
  id: string;
  name: string;
  fundingSource?: string | null;
  type?: PocketType | null;
  balance?: number | null;
  reservedSavings?: number;
  iconName?: PocketIcon | null;
  iconColor: PocketIconColor | null;
  iconImageBase64?: string | null;
  spent: number;
  allocated: number;
  categoryIdsJson: string;
}

export function toPocketEntity({
  categoryIdsJson,
  iconColor,
  iconImageBase64,
  ...pocket
}: PocketModel): PocketEntity {
  let categoryIds: unknown;
  try {
    categoryIds = JSON.parse(categoryIdsJson);
  } catch (cause) {
    throw new DatabaseException("invalid-stored-pocket-membership", undefined, cause);
  }
  if (
    !decodePocketId(pocket.id) ||
    !pocket.name.trim() ||
    (pocket.type != null && !POCKET_TYPES.includes(pocket.type)) ||
    (pocket.iconName != null && !POCKET_ICONS.includes(pocket.iconName)) ||
    (iconColor != null &&
      !POCKET_ICON_COLORS.some((color) => color === iconColor) &&
      normalizePocketIconHex(iconColor) === null) ||
    (pocket.balance != null && !Number.isSafeInteger(pocket.balance)) ||
    (pocket.reservedSavings != null &&
      (!Number.isSafeInteger(pocket.reservedSavings) || pocket.reservedSavings < 0)) ||
    !Array.isArray(categoryIds) ||
    !categoryIds.every((key) => typeof key === "string" && key.length > 0)
  )
    throw new DatabaseException("invalid-stored-pocket");
  return {
    ...pocket,
    iconColor: iconColor ?? undefined,
    // A damaged optional icon must not block access to the pocket or its balance.
    iconImageBase64: isPocketIconImageBase64(iconImageBase64) ? iconImageBase64 : undefined,
    categoryIds,
  };
}

export interface NewPocketModel {
  categoryIds: readonly string[];
  name: string;
  type: string;
  balance: number;
  iconName: string;
  iconColor?: string;
  iconImageBase64?: string | null;
}
