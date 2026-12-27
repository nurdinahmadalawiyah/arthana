import assert from "node:assert/strict";
import { test } from "node:test";
import {
  applyPostedTransaction,
  reversePostedTransaction,
} from "@/features/finance/domain/transaction-balances";
import type { PocketEntity } from "@/features/pockets/domain/entities/pocket-entity";
import type { TransactionRecord } from "@/features/transactions/domain/transactionConfig";

const cash: PocketEntity = {
  id: "custom-1",
  name: "Cash",
  balance: 10000,
  spent: 0,
  allocated: 0,
  reservedSavings: 3000,
};
const bank: PocketEntity = {
  ...cash,
  id: "custom-2",
  name: "Bank",
  balance: 5000,
  reservedSavings: 0,
};
const state = { pockets: { [cash.id]: cash, [bank.id]: bank }, goals: [] };
const transfer: Extract<TransactionRecord, { type: "transfer" }> = {
  id: "recorded-1",
  type: "transfer",
  title: "Transfer",
  amount: 8000,
  pocketId: cash.id,
  pocketLabel: cash.name,
  destinationPocketId: bank.id,
  destinationPocketLabel: bank.name,
  categoryId: null,
  isImpulsive: false,
  date: "2026-01-02",
  timeLabel: "10:00",
  iconName: "transfer",
};
test("transfer preserves total balance and moves reserved savings; reverse restores both", () => {
  const posted = applyPostedTransaction(state, transfer, cash, bank);
  assert.ok(posted);
  assert.equal(posted.pockets[cash.id].balance, 2000);
  assert.equal(posted.pockets[bank.id].balance, 13000);
  assert.equal(posted.pockets[bank.id].reservedSavings, 1000);
  assert.deepEqual(
    reversePostedTransaction(posted, transfer, posted.adjustments).pockets,
    state.pockets
  );
});
test("rejects invalid amount, same pocket and insufficient balance", () => {
  assert.equal(
    applyPostedTransaction(state, { ...transfer, amount: 10001 }, cash, bank),
    undefined
  );
  assert.equal(applyPostedTransaction(state, { ...transfer, amount: 0 }, cash, bank), undefined);
  assert.equal(
    applyPostedTransaction(state, { ...transfer, destinationPocketId: cash.id }, cash, cash),
    undefined
  );
});
