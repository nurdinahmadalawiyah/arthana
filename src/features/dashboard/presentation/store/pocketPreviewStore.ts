import { create } from "zustand";
import {
  getExpenseCategoryForSubcategory,
  type CashflowDraft,
  type CashflowTransaction,
  type TransactionRecord,
} from "@/features/transactions/domain/transactionConfig";
import {
  canTransferFromBalance,
  getSavingsUsed,
} from "@/features/transactions/domain/transactionEntry";
import { useExpenseSubcategoryStore } from "@/features/transactions/presentation/store/expenseSubcategoryStore";
import type { CategorySubPocket, PocketDetailEdits } from "../../domain/categoryDetailConfig";

interface PocketPreviewState {
  pockets: Record<string, CategorySubPocket>;
  showPocket: (pocket: CategorySubPocket) => void;
  edits: Record<string, PocketDetailEdits>;
  updatePocket: (id: string, edits: PocketDetailEdits) => void;
  transactions: TransactionRecord[];
  recordTransaction: (transaction: CashflowDraft, pocket: CategorySubPocket) => void;
  recordTransfer: (
    draft: Pick<CashflowTransaction, "title" | "amount" | "date" | "timeLabel">,
    source: CategorySubPocket,
    destination: CategorySubPocket
  ) => boolean;
  categoryAllocations: Partial<Record<string, number>>;
  updateCategoryAllocation: (id: string, amount: number) => void;
}

export const usePocketPreviewStore = create<PocketPreviewState>((set) => ({
  pockets: {},
  showPocket: (pocket) => set(({ pockets }) => ({ pockets: { ...pockets, [pocket.id]: pocket } })),
  edits: {},
  updatePocket: (id, values) =>
    set(({ edits }) => ({ edits: { ...edits, [id]: { ...edits[id], ...values } } })),
  transactions: [],
  recordTransaction: (transaction, pocket) =>
    set((state) => {
      const { edits, transactions } = state;
      const isExpense = transaction.type === "expense";
      const categoryId = isExpense
        ? getExpenseCategoryForSubcategory(
            transaction.subcategoryId,
            useExpenseSubcategoryStore.getState().customSubcategories
          )
        : null;
      if (isExpense && !categoryId) return state;

      const current = { ...pocket, ...edits[pocket.id] };
      const balance = current.balance ?? 0;
      const reserved = current.reservedSavings ?? 0;
      return {
        transactions: [
          {
            ...transaction,
            categoryId,
            id: `recorded-${transactions.length + 1}`,
          },
          ...transactions,
        ],
        edits: {
          ...edits,
          [pocket.id]: {
            ...edits[pocket.id],
            balance: balance + (isExpense ? -transaction.amount : transaction.amount),
            reservedSavings: isExpense
              ? reserved - getSavingsUsed(transaction.amount, current.balance, reserved)
              : reserved,
          },
        },
      };
    }),
  recordTransfer: (draft, source, destination) => {
    let recorded = false;
    set((state) => {
      const { edits, transactions } = state;
      const from = { ...source, ...edits[source.id] };
      const to = { ...destination, ...edits[destination.id] };
      const { amount } = draft;
      const balance = from.balance ?? 0;
      if (from.id === to.id || !canTransferFromBalance(amount, balance)) return state;

      const sourceSavings = from.reservedSavings ?? 0;
      const savingsMoved = getSavingsUsed(amount, balance, sourceSavings);
      recorded = true;
      return {
        transactions: [
          {
            ...draft,
            id: `recorded-${transactions.length + 1}`,
            type: "transfer",
            pocketId: from.id,
            pocketLabel: from.name,
            destinationPocketId: to.id,
            destinationPocketLabel: to.name,
            categoryId: null,
            isImpulsive: false,
            iconName: "transfer",
          },
          ...transactions,
        ],
        edits: {
          ...edits,
          [from.id]: {
            ...edits[from.id],
            balance: balance - amount,
            reservedSavings: sourceSavings - savingsMoved,
          },
          [to.id]: {
            ...edits[to.id],
            balance: (to.balance ?? 0) + amount,
            reservedSavings: (to.reservedSavings ?? 0) + savingsMoved,
          },
        },
      };
    });
    return recorded;
  },
  categoryAllocations: {},
  updateCategoryAllocation: (id, amount) =>
    set(({ categoryAllocations }) => ({
      categoryAllocations: { ...categoryAllocations, [id]: amount },
    })),
}));
