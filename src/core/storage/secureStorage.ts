import * as SecureStore from "expo-secure-store";
import { log } from "@core/logger/logger";
import { StorageException, withException } from "@/core/errors";

export const APP_PREFERENCE_KEYS = {
  language: "app_language",
  themeMode: "app_theme_mode",
  tabBarVariant: "tab_bar_variant",
} as const;

let pendingMutation = Promise.resolve();

function queueMutation(mutate: () => Promise<void>): Promise<void> {
  const result = pendingMutation.then(mutate);
  pendingMutation = result.catch(() => undefined);
  return result;
}

export const secureStorage = {
  setItem(key: string, value: string): Promise<void> {
    return queueMutation(async () => {
      try {
        await SecureStore.setItemAsync(key, value);
      } catch (error) {
        log.error(`SecureStore setItem error [${key}]:`, error);
      }
    });
  },

  async getItem(key: string): Promise<string | null> {
    try {
      return await SecureStore.getItemAsync(key);
    } catch (error) {
      log.error(`SecureStore getItem error [${key}]:`, error);
      return null;
    }
  },

  removeItem(key: string): Promise<void> {
    return queueMutation(async () => {
      try {
        await SecureStore.deleteItemAsync(key);
      } catch (error) {
        log.error(`SecureStore removeItem error [${key}]:`, error);
      }
    });
  },
};

export function clearAppPreferences(): Promise<void> {
  return queueMutation(() =>
    withException(
      async () => {
        if (!(await SecureStore.isAvailableAsync())) return;
        for (const key of Object.values(APP_PREFERENCE_KEYS)) {
          await SecureStore.deleteItemAsync(key);
        }
      },
      (cause) => new StorageException("clear-app-preferences-failed", undefined, cause)
    )
  );
}
