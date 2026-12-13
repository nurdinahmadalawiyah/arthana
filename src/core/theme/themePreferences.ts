import { Uniwind } from "uniwind";
import { secureStorage } from "@/core/storage/secureStorage";
import type { BudgetingPersonaId } from "@/features/quiz/domain/quizConfig";
import { resolveBudgetingPersonaId } from "@/features/quiz/domain/quizRevealConfig";
import { usePersonaStore } from "@/features/quiz/presentation/usePersonaStore";
import { applyPersonaAccentTheme } from "./personaTheme";

const THEME_MODE_KEY = "app_theme_mode";
const THEME_PERSONA_KEY = "app_theme_persona";

let restoration: Promise<void> | undefined;
let pendingWrite = Promise.resolve();

function savePreference(key: string, value: string) {
  // Keep rapid changes in order so the last selection is restored on relaunch.
  pendingWrite = pendingWrite.then(() => secureStorage.setItem(key, value));
  return pendingWrite;
}

function applyThemePersona(personaId: BudgetingPersonaId) {
  usePersonaStore.getState().setPersonaId(personaId);
  applyPersonaAccentTheme(personaId);
}

export function restoreThemePreferences() {
  restoration ??= Promise.all([
    secureStorage.getItem(THEME_MODE_KEY),
    secureStorage.getItem(THEME_PERSONA_KEY),
  ]).then(([mode, persona]) => {
    if (persona) applyThemePersona(resolveBudgetingPersonaId(persona));
    Uniwind.setTheme(mode === "light" ? "light" : "dark");
  });
  return restoration;
}

export function setThemeMode(mode: "light" | "dark") {
  Uniwind.setTheme(mode);
  return savePreference(THEME_MODE_KEY, mode);
}

export function setThemePersona(personaId: BudgetingPersonaId) {
  applyThemePersona(personaId);
  return savePreference(THEME_PERSONA_KEY, personaId);
}
