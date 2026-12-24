import { Uniwind } from "uniwind";
import { APP_PREFERENCE_KEYS, secureStorage } from "@/core/storage/secureStorage";

const DEFAULT_THEME_MODE = "dark";

let restoration: Promise<void> | undefined;

export function restoreThemePreferences() {
  restoration ??= secureStorage.getItem(APP_PREFERENCE_KEYS.themeMode).then((mode) => {
    Uniwind.setTheme(mode === "light" ? "light" : DEFAULT_THEME_MODE);
  });
  return restoration;
}

export function setThemeMode(mode: "light" | "dark") {
  Uniwind.setTheme(mode);
  return secureStorage.setItem(APP_PREFERENCE_KEYS.themeMode, mode);
}

export function resetThemeMode() {
  Uniwind.setTheme(DEFAULT_THEME_MODE);
}
