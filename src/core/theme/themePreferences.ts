import { Uniwind } from "uniwind";
import { create } from "zustand";
import { ValidationException } from "@/core/errors";
import { APP_PREFERENCE_KEYS, secureStorage } from "@/core/storage/secureStorage";

export const THEME_MODES = ["system", "light", "dark"] as const;
export type ThemeMode = (typeof THEME_MODES)[number];

const DEFAULT_THEME_MODE: ThemeMode = "system";

const useThemePreferenceStore = create<{
  preference: ThemeMode;
  preview: ThemeMode | null;
}>(() => ({ preference: DEFAULT_THEME_MODE, preview: null }));

let restoration: Promise<void> | undefined;

export function useThemePreference() {
  return useThemePreferenceStore((state) => state.preference);
}

function isThemeMode(value: unknown): value is ThemeMode {
  return THEME_MODES.some((mode) => mode === value);
}

function commitThemeMode(mode: ThemeMode) {
  Uniwind.setTheme(mode);
  useThemePreferenceStore.setState({ preference: mode, preview: null });
}

export function restoreThemePreferences() {
  restoration ??= secureStorage.getItem(APP_PREFERENCE_KEYS.themeMode).then((mode) => {
    commitThemeMode(isThemeMode(mode) ? mode : DEFAULT_THEME_MODE);
  });
  return restoration;
}

export function previewThemeMode(mode: string) {
  if (!isThemeMode(mode)) throw new ValidationException("invalid-app-theme");
  Uniwind.setTheme(mode);
  useThemePreferenceStore.setState({ preview: mode });
}

export function cancelThemePreview() {
  const { preference, preview } = useThemePreferenceStore.getState();
  if (preview === null) return;
  Uniwind.setTheme(preference);
  useThemePreferenceStore.setState({ preview: null });
}

export async function setThemeMode(mode: string) {
  if (!isThemeMode(mode)) throw new ValidationException("invalid-app-theme");
  try {
    await secureStorage.setItem(APP_PREFERENCE_KEYS.themeMode, mode);
  } catch (error) {
    cancelThemePreview();
    throw error;
  }
  commitThemeMode(mode);
}

export function resetThemeMode() {
  commitThemeMode(DEFAULT_THEME_MODE);
}
