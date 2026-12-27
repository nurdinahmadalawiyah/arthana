import assert from "node:assert/strict";
import { test } from "node:test";
import {
  parseAllocationParam,
  parseRupiahParam,
} from "@/features/onboarding/presentation/utils/budget-setup-params";

test("Whole rupiah route values preserve zero and safe integers", () => {
  assert.equal(parseRupiahParam("0"), 0);
  assert.equal(parseRupiahParam("4000001"), 4_000_001);
  assert.equal(parseRupiahParam(String(Number.MAX_SAFE_INTEGER)), Number.MAX_SAFE_INTEGER);
  assert.deepEqual(parseAllocationParam("2000000,1200000,800000"), [2_000_000, 1_200_000, 800_000]);
});

test("Malformed, repeated or unsafe route values are not converted into valid amounts", () => {
  for (const value of [
    undefined,
    "",
    " ",
    "1.5",
    "-1",
    "1e6",
    "12abc",
    "0x10",
    "9007199254740992",
    ["1", "2"],
  ]) {
    assert.ok(Number.isNaN(parseRupiahParam(value)));
  }
  assert.deepEqual(parseAllocationParam(undefined), []);
  assert.deepEqual(parseAllocationParam(["1", "2"]), []);
  assert.ok(Number.isNaN(parseAllocationParam("1,,2")[1]));
});
