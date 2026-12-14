import type { RecordedTransaction } from "@/features/transactions/domain/transactionConfig";

export function getDailyCashflow(
  transactions: readonly RecordedTransaction[],
  month: string,
  today: string
) {
  const [year, monthNumber] = month.split("-").map(Number);
  const monthLength = new Date(Date.UTC(year, monthNumber, 0)).getUTCDate();
  const days = Array.from({ length: monthLength }, (_, index) => ({
    day: index + 1,
    income: 0,
    expense: 0,
  }));
  const prefix = `${month}-`;
  let lastTransactionDay = 0;

  for (const tx of transactions) {
    if ((tx.type !== "income" && tx.type !== "expense") || !tx.date.startsWith(prefix)) continue;
    const point = days[Number(tx.date.slice(8)) - 1];
    if (!point) continue;
    point[tx.type] += tx.amount;
    lastTransactionDay = Math.max(lastTransactionDay, point.day);
  }

  // Keep dated entries visible, but don't plot unobserved future days as zero.
  const todayMonth = today.slice(0, 7);
  const elapsed = month === todayMonth ? Number(today.slice(8)) : 0;
  const end = month < todayMonth ? monthLength : Math.max(elapsed, lastTransactionDay);
  return { days: days.slice(0, end), lastTransactionDay };
}
