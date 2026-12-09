import { create } from "zustand";

interface EntryRequest {
  key: number;
  isOpen: boolean;
  pocketId?: string;
}

interface TransactionEntryState {
  request: EntryRequest | undefined;
  open: (pocketId?: string) => void;
  close: (key: number) => void;
}

export const useTransactionEntryStore = create<TransactionEntryState>((set) => ({
  request: undefined,
  open: (pocketId) =>
    set(({ request }) =>
      request?.isOpen ? {} : { request: { key: (request?.key ?? 0) + 1, isOpen: true, pocketId } }
    ),
  close: (key) =>
    set((state) => {
      const { request } = state;
      return request?.key === key && request.isOpen
        ? { request: { ...request, isOpen: false } }
        : state;
    }),
}));
