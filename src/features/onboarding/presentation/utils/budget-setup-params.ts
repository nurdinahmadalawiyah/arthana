// Route parameters are untrusted; accept only whole, non-negative rupiah amounts.
export function parseRupiahParam(value: unknown): number {
  if (typeof value !== "string" || !/^\d+$/.test(value)) return Number.NaN;
  const amount = Number(value);
  return Number.isSafeInteger(amount) ? amount : Number.NaN;
}

export function parseAllocationParam(value: unknown): number[] {
  return typeof value === "string" ? value.split(",").map(parseRupiahParam) : [];
}
