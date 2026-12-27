import {
  getExpenseCategoryForSubcategory,
  getTransactionExpenseSubcategoryId,
  type CustomExpenseSubcategories,
  type ExpenseCategory,
  type SelectableExpenseSubcategory,
  type TransactionRecord,
} from "@/features/transactions/domain/transactionConfig";

export interface ExpenseSummary<T extends TransactionRecord = TransactionRecord> {
  total: number;
  transactions: T[];
}

export function getCategoryExpenseBreakdown<T extends TransactionRecord>(
  transactions: readonly T[],
  categoryId: ExpenseCategory,
  month: string,
  customSubcategories: CustomExpenseSubcategories
) {
  const byPocket = new Map<string, { id: string; name: string; amount: number }>();
  const bySubcategory = new Map<SelectableExpenseSubcategory, ExpenseSummary<T>>();
  let uncategorizedAmount = 0;

  for (const transaction of transactions) {
    if (
      transaction.type !== "expense" ||
      transaction.categoryId !== categoryId ||
      !transaction.date.startsWith(`${month}-`)
    ) {
      continue;
    }

    const pocket = byPocket.get(transaction.pocketId);
    if (pocket) {
      pocket.amount += transaction.amount;
    } else {
      byPocket.set(transaction.pocketId, {
        id: transaction.pocketId,
        name: transaction.pocketLabel,
        amount: transaction.amount,
      });
    }

    const subcategoryId = getTransactionExpenseSubcategoryId(transaction);
    if (
      !subcategoryId ||
      getExpenseCategoryForSubcategory(subcategoryId, customSubcategories) !== categoryId
    ) {
      uncategorizedAmount += transaction.amount;
      continue;
    }

    const summary = bySubcategory.get(subcategoryId);
    if (summary) {
      summary.total += transaction.amount;
      summary.transactions.push(transaction);
    } else {
      bySubcategory.set(subcategoryId, {
        total: transaction.amount,
        transactions: [transaction],
      });
    }
  }

  return { byPocket: [...byPocket.values()], bySubcategory, uncategorizedAmount };
}
