const maxRupiahDigits = 12;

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
  const digits = raw.replace(/\D/g, "").slice(0, maxRupiahDigits);
  return digits ? Number(digits) : null;
}

export type RupiahKey =
  "0" | "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | "9" | "00" | "000" | "backspace" | "clear";

export function applyRupiahKey(amount: number | null, key: RupiahKey): number | null {
  if (key === "clear") return null;
  const digits = String(amount ?? "");
  const next = key === "backspace" ? digits.slice(0, -1) : digits + key;
  return parseRupiahInput(next.replace(/^0+(?=\d)/, ""));
}
