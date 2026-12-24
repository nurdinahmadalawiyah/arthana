import assert from "node:assert/strict";
import { test } from "node:test";
import {
  applyRupiahKey,
  formatRupiahDisplay,
  formatRupiahInput,
  parseRupiahInput,
} from "@/core/utils/currency";

test("formatRupiahDisplay formats positive, negative, and non-finite numbers", () => {
  assert.equal(formatRupiahDisplay(1250000), "Rp 1.250.000");
  assert.equal(formatRupiahDisplay(-5000, "IDR"), "-IDR 5.000");
  assert.equal(formatRupiahDisplay(Number.NaN), "Rp 0");
});

test("formatRupiahInput and parseRupiahInput handle digits and limits", () => {
  assert.equal(formatRupiahInput(null), "");
  assert.equal(formatRupiahInput(-1), "");
  assert.equal(formatRupiahInput(25000), "25.000");
  assert.equal(parseRupiahInput("Rp 12.345"), 12345);
  assert.equal(parseRupiahInput("123456789012345"), 123456789012);
  assert.equal(parseRupiahInput(""), null);
});

test("applyRupiahKey processes keypad digits, backspace, and clear", () => {
  assert.equal(applyRupiahKey(null, "5"), 5);
  assert.equal(applyRupiahKey(5, "000"), 5000);
  assert.equal(applyRupiahKey(5000, "backspace"), 500);
  assert.equal(applyRupiahKey(500, "clear"), null);
});
