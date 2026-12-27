import i18n from "./index";
import { APP_PREFERENCE_KEYS, secureStorage } from "@/core/storage/secureStorage";
import { ValidationException } from "@/core/errors";

export function isAppLanguage(value: unknown): value is "id" | "en" {
  return value === "id" || value === "en";
}

export async function restoreLanguagePreference() {
  const saved = await secureStorage.getItem(APP_PREFERENCE_KEYS.language);
  if (isAppLanguage(saved)) await i18n.changeLanguage(saved);
}
export async function saveLanguagePreference(language: string) {
  if (!isAppLanguage(language)) throw new ValidationException("invalid-app-language");
  await secureStorage.setItem(APP_PREFERENCE_KEYS.language, language);
  await i18n.changeLanguage(language);
}
