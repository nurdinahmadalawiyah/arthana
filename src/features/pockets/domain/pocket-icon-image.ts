export const POCKET_ICON_IMAGE_MAX_EDGE = 128;

const MAX_BASE64_LENGTH = 96 * 1024;
const PNG_HEADER_BASE64 = "iVBORw0KGgoAAAANSUhEUg";

export function getPocketIconImageUri(base64: string): string {
  return `data:image/png;base64,${base64}`;
}

export function isPocketIconImageBase64(value: unknown): value is string {
  return (
    typeof value === "string" &&
    value.length <= MAX_BASE64_LENGTH &&
    value.length % 4 === 0 &&
    value.startsWith(PNG_HEADER_BASE64) &&
    /^[A-Za-z0-9+/]+={0,2}$/.test(value)
  );
}
