import { create } from "zustand";
import i18n, { getSystemLanguage } from "./index";
import { APP_PREFERENCE_KEYS, secureStorage } from "@/core/storage/secureStorage";
import { ValidationException } from "@/core/errors";

export const LANGUAGE_PREFERENCES = ["system", "id", "en"] as const;
export type LanguagePreference = (typeof LANGUAGE_PREFERENCES)[number];

const useLanguagePreferenceStore = create<{
  preference: LanguagePreference;
  preview: LanguagePreference | null;
}>(() => ({ preference: "system", preview: null }));

export function useLanguagePreference() {
  return useLanguagePreferenceStore((state) => state.preference);
}

function isLanguagePreference(value: unknown): value is LanguagePreference {
  return LANGUAGE_PREFERENCES.some((preference) => preference === value);
}

function applyLanguagePreference(preference: LanguagePreference) {
  return i18n.changeLanguage(preference === "system" ? getSystemLanguage() : preference);
}

export async function restoreLanguagePreference() {
  const saved = await secureStorage.getItem(APP_PREFERENCE_KEYS.language);
  if (saved === null) {
    await resetLanguagePreference();
  } else if (isLanguagePreference(saved)) {
    useLanguagePreferenceStore.setState({ preference: saved, preview: null });
    await applyLanguagePreference(saved);
  }
}

export async function saveLanguagePreference(language: string) {
  if (!isLanguagePreference(language)) throw new ValidationException("invalid-app-language");
  try {
    await secureStorage.setItem(APP_PREFERENCE_KEYS.language, language);
  } catch (error) {
    await cancelLanguagePreview();
    throw error;
  }
  useLanguagePreferenceStore.setState({ preference: language, preview: null });
  await applyLanguagePreference(language);
}

export async function previewLanguagePreference(language: string) {
  if (!isLanguagePreference(language)) throw new ValidationException("invalid-app-language");
  useLanguagePreferenceStore.setState({ preview: language });
  await applyLanguagePreference(language);
}

export async function cancelLanguagePreview() {
  const { preference } = useLanguagePreferenceStore.getState();
  useLanguagePreferenceStore.setState({ preview: null });
  await applyLanguagePreference(preference);
}

export async function resetLanguagePreference() {
  useLanguagePreferenceStore.setState({ preference: "system", preview: null });
  await applyLanguagePreference("system");
}

export async function refreshSystemLanguage() {
  const { preference, preview } = useLanguagePreferenceStore.getState();
  if ((preview ?? preference) !== "system") return;
  const language = getSystemLanguage();
  if (i18n.language !== language) await i18n.changeLanguage(language);
}
