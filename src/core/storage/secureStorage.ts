import * as SecureStore from "expo-secure-store";
import { StorageException, withException } from "@/core/errors";

export const APP_PREFERENCE_KEYS = {
  language: "app_language",
  themeMode: "app_theme_mode",
  dashboardPattern: "dashboard_pattern",
  tabBarVariant: "tab_bar_variant",
} as const;

let pendingMutation = Promise.resolve();

function queueMutation(mutate: () => Promise<void>): Promise<void> {
  const result = pendingMutation.then(mutate);
  pendingMutation = result.catch(() => undefined);
  return result;
}

const withStorage = <T>(operation: () => Promise<T>) =>
  withException(
    operation,
    (cause) => new StorageException("app-preference-storage-failed", undefined, cause)
  );

export const secureStorage = {
  setItem(key: string, value: string): Promise<void> {
    return queueMutation(() => withStorage(() => SecureStore.setItemAsync(key, value)));
  },
  async getItem(key: string): Promise<string | null> {
    await pendingMutation;
    return withStorage(() => SecureStore.getItemAsync(key));
  },
  removeItem(key: string): Promise<void> {
    return queueMutation(() => withStorage(() => SecureStore.deleteItemAsync(key)));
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
