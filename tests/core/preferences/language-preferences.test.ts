import assert from "node:assert/strict";
import { mock, test } from "node:test";
let stored: string | null = null;
let selected = "id";
let fail = false;
mock.module("expo-secure-store", {
  exports: {
    getItemAsync: async () => stored,
    setItemAsync: async (_key: string, value: string) => {
      if (fail) throw Error("disk");
      stored = value;
    },
    deleteItemAsync: async () => {
      stored = null;
    },
    isAvailableAsync: async () => true,
  },
});
mock.module(new URL("../../../src/core/i18n/index.ts", import.meta.url), {
  exports: {
    default: {
      changeLanguage: async (value: string) => {
        selected = value;
      },
    },
    getSystemLanguage: () => "id",
  },
});
const { restoreLanguagePreference, saveLanguagePreference } =
  await import("@/core/i18n/language-preferences");
test("saved supported locale restores and failed write does not change committed language", async () => {
  await saveLanguagePreference("en");
  assert.equal(stored, "en");
  selected = "id";
  await restoreLanguagePreference();
  assert.equal(selected, "en");
  fail = true;
  await assert.rejects(() => saveLanguagePreference("id"), {
    code: "app-preference-storage-failed",
  });
  assert.equal(selected, "en");
  fail = false;
  await assert.rejects(() => saveLanguagePreference("fr"), { code: "invalid-app-language" });
  stored = "fr";
  await restoreLanguagePreference();
  assert.equal(selected, "en");
});
