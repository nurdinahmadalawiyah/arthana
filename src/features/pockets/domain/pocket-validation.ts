import { ValidationException } from "@/core/errors";
import { POCKET_TYPES, POCKET_ICONS, POCKET_ICON_COLORS } from "./pocket-config";
import { normalizePocketIconHex } from "./pocket-icon-color";
import { isPocketIconImageBase64 } from "./pocket-icon-image";
import type { PocketDetailEdits } from "./entities/pocket-entity";

export function validatePocketDetails<T extends PocketDetailEdits>(values: T): T {
  if (values.balance != null && (!Number.isSafeInteger(values.balance) || values.balance < 0))
    throw new ValidationException("invalid-pocket-balance");
  if (values.iconImageBase64 != null && !isPocketIconImageBase64(values.iconImageBase64))
    throw new ValidationException("invalid-pocket-icon-image");
  if (
    (values.name !== undefined && !values.name.trim()) ||
    (values.categoryIds !== undefined &&
      (!values.categoryIds.length ||
        !values.categoryIds.every((key) => typeof key === "string" && key.trim()))) ||
    (values.type != null && !POCKET_TYPES.includes(values.type)) ||
    (values.iconName != null && !POCKET_ICONS.includes(values.iconName)) ||
    (values.iconColor != null &&
      !POCKET_ICON_COLORS.some((color) => color === values.iconColor) &&
      !normalizePocketIconHex(values.iconColor))
  )
    throw new ValidationException("invalid-pocket");
  return {
    ...values,
    ...(values.name !== undefined ? { name: values.name.trim() } : {}),
    ...(values.categoryIds !== undefined ? { categoryIds: [...new Set(values.categoryIds)] } : {}),
  };
}
