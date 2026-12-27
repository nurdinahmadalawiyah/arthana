import { ValidationException } from "@/core/errors";

export function decodePocketId(id: string): number | undefined {
  const digits = /^custom-([1-9]\d*)$/.exec(id)?.[1];
  if (!digits) return undefined;
  const value = Number(digits);
  return Number.isSafeInteger(value) ? value : undefined;
}
export function requirePocketId(id: string): number {
  const value = decodePocketId(id);
  if (value === undefined) throw new ValidationException("invalid-pocket-id");
  return value;
}
