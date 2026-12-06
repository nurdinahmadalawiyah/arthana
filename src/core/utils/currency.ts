function formatRupiahDigits(amount: number): string {
  return Math.floor(amount)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

export function formatRupiahDisplay(amount: number, prefix = "Rp"): string {
  if (!Number.isFinite(amount)) {
    return `${prefix} 0`;
  }
  const absFormatted = formatRupiahDigits(Math.abs(amount));
  return amount < 0 ? `-${prefix} ${absFormatted}` : `${prefix} ${absFormatted}`;
}

export function formatRupiahInput(amount: number | null): string {
  return amount === null || !Number.isFinite(amount) || amount < 0
    ? ""
    : formatRupiahDigits(amount);
}

export function parseRupiahInput(raw: string): number | null {
  const digits = raw.replace(/\D/g, "").slice(0, 12);
  return digits ? Number(digits) : null;
}
