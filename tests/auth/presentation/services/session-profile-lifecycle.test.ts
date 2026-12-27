import assert from "node:assert/strict";
import { beforeEach, mock, test } from "node:test";
import type { LocalProfileEntity } from "@/features/auth/domain/entities/local-profile-entity";

const sourceRoot = new URL("../../../../src/", import.meta.url);
const changeLanguage = mock.fn(async () => {});
const resetThemeMode = mock.fn();
const resetTabBarVariant = mock.fn(async () => {});
const restoreProfilePersona = mock.fn();
const clearFinancialState = mock.fn();
const hydrateFinancialState = mock.fn(async () => {});
const setNotificationState = mock.fn();
const clearExpenseSubcategories = mock.fn();
const initialNotificationState = { unreadCount: 0 };

mock.module(new URL("core/i18n/index.ts", sourceRoot), {
  exports: { default: { changeLanguage }, getSystemLanguage: () => "id" },
});
mock.module(new URL("core/storage/secureStorage.ts", sourceRoot), {
  exports: { APP_PREFERENCE_KEYS: { language: "app_language" }, secureStorage: {} },
});
mock.module(new URL("core/theme/themePreferences.ts", sourceRoot), {
  exports: { resetThemeMode },
});
mock.module(new URL("shared/components/layout/tabBarVariantStore.ts", sourceRoot), {
  exports: { resetTabBarVariant },
});
mock.module(new URL("core/theme/profile-persona.ts", sourceRoot), {
  exports: { restoreProfilePersona },
});
mock.module(new URL("features/finance/presentation/index.ts", sourceRoot), {
  exports: { clearFinancialState, hydrateFinancialState },
});
mock.module(
  new URL("features/notifications/presentation/store/notification-preview-store.ts", sourceRoot),
  {
    exports: {
      useNotificationPreviewStore: {
        getInitialState: () => initialNotificationState,
        setState: setNotificationState,
      },
    },
  }
);
mock.module(new URL("features/transactions/presentation/expense-subcategory-api.ts", sourceRoot), {
  exports: { clearExpenseSubcategories },
});

const { clearProfileCaches, hydrateProfile, resetAppPreferences } =
  await import("@/features/auth/presentation/services/session-profile-lifecycle");

const profile: LocalProfileEntity = {
  id: "profile-1",
  displayName: "Nara",
  methodId: "method-1",
  firebaseUid: null,
  useGoogleGreetingName: false,
  onboarded: true,
};

beforeEach(() => {
  changeLanguage.mock.resetCalls();
  resetThemeMode.mock.resetCalls();
  resetTabBarVariant.mock.resetCalls();
  restoreProfilePersona.mock.resetCalls();
  clearFinancialState.mock.resetCalls();
  hydrateFinancialState.mock.resetCalls();
  setNotificationState.mock.resetCalls();
  clearExpenseSubcategories.mock.resetCalls();
});

test("clearProfileCaches resets all profile-scoped stores and persona", () => {
  clearProfileCaches();

  assert.equal(clearFinancialState.mock.callCount(), 1);
  assert.equal(clearExpenseSubcategories.mock.callCount(), 1);
  assert.equal(setNotificationState.mock.callCount(), 1);
  assert.deepEqual(setNotificationState.mock.calls[0]?.arguments, [initialNotificationState]);
  assert.deepEqual(restoreProfilePersona.mock.calls[0]?.arguments, [null]);
});

test("resetAppPreferences resets theme, tab bar variant, and language", async () => {
  await resetAppPreferences();

  assert.equal(resetThemeMode.mock.callCount(), 1);
  assert.equal(resetTabBarVariant.mock.callCount(), 1);
  assert.deepEqual(changeLanguage.mock.calls[0]?.arguments, ["id"]);
});

test("hydrateProfile optionally clears caches then hydrates finance and persona", async () => {
  await hydrateProfile(profile, false);
  assert.equal(clearFinancialState.mock.callCount(), 0);
  assert.deepEqual(hydrateFinancialState.mock.calls[0]?.arguments, ["profile-1"]);
  assert.deepEqual(restoreProfilePersona.mock.calls[0]?.arguments, ["method-1"]);

  await hydrateProfile(profile, true);
  assert.equal(clearFinancialState.mock.callCount(), 1);
});
