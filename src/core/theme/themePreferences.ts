import { Uniwind } from "uniwind";
import { secureStorage } from "@/core/storage/secureStorage";

const THEME_MODE_KEY = "app_theme_mode";

let restoration: Promise<void> | undefined;
let pendingWrite = Promise.resolve();

function savePreference(key: string, value: string) {
  // Keep rapid changes in order so the last selection is restored on relaunch.
  pendingWrite = pendingWrite.then(() => secureStorage.setItem(key, value));
  return pendingWrite;
}

export function restoreThemePreferences() {
  restoration ??= secureStorage.getItem(THEME_MODE_KEY).then((mode) => {
    Uniwind.setTheme(mode === "light" ? "light" : "dark");
  });
  return restoration;
}

export function setThemeMode(mode: "light" | "dark") {
  Uniwind.setTheme(mode);
  return savePreference(THEME_MODE_KEY, mode);
}
