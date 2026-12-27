/** Normalize query and searchable labels consistently across features. */
export function normalizeSearchText(value: string) {
  return value.normalize("NFKC").trim().toLocaleLowerCase();
}
