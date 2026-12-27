import { Uniwind } from "uniwind";
import { ValidationException } from "@/core/errors";
import { APP_PREFERENCE_KEYS, secureStorage } from "@/core/storage/secureStorage";

export const THEME_MODES = ["system", "light", "dark"] as const;
export type ThemeMode = (typeof THEME_MODES)[number];

const DEFAULT_THEME_MODE: ThemeMode = "system";

let restoration: Promise<void> | undefined;

function isThemeMode(value: unknown): value is ThemeMode {
  return THEME_MODES.some((mode) => mode === value);
}

export function restoreThemePreferences() {
  restoration ??= secureStorage.getItem(APP_PREFERENCE_KEYS.themeMode).then((mode) => {
    Uniwind.setTheme(isThemeMode(mode) ? mode : DEFAULT_THEME_MODE);
  });
  return restoration;
}

export async function setThemeMode(mode: string) {
  if (!isThemeMode(mode)) throw new ValidationException("invalid-app-theme");
  await secureStorage.setItem(APP_PREFERENCE_KEYS.themeMode, mode);
  Uniwind.setTheme(mode);
}

export function resetThemeMode() {
  Uniwind.setTheme(DEFAULT_THEME_MODE);
}
