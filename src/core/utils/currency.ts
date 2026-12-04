export function formatRupiahDisplay(amount: number, prefix = "Rp"): string {
  if (!Number.isFinite(amount)) {
    return `${prefix} 0`;
  }
  const absFormatted = Math.floor(Math.abs(amount))
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return amount < 0 ? `-${prefix} ${absFormatted}` : `${prefix} ${absFormatted}`;
}
