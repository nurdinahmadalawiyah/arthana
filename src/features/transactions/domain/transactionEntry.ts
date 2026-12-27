export { toLocalCalendarDate as getLocalTransactionDate } from "@/core/utils/date";

export function getSavingsUsed(amount: number, balance: number | null | undefined, reserved = 0) {
  if (balance == null || reserved <= 0) return 0;
  const reservedBalance = Math.max(0, Math.min(balance, reserved));
  const available = Math.max(0, balance - reservedBalance);
  return Math.max(0, Math.min(reservedBalance, amount - available));
}

export function canTransferFromBalance(amount: number, balance: number | null | undefined) {
  return Number.isSafeInteger(amount) && amount > 0 && balance != null && amount <= balance;
}
