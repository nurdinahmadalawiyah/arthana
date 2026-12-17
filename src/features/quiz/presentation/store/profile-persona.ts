import { authUseCases } from "@/core/di/auth";
import { applyPersonaAccentTheme } from "@/core/theme/personaTheme";
import type { BudgetingPersonaId } from "../../domain/quizConfig";
import { resolveBudgetingPersonaId } from "../../domain/quizRevealConfig";
import { usePersonaStore } from "../usePersonaStore";

function applyThemePersona(personaId: BudgetingPersonaId) {
  usePersonaStore.getState().setPersonaId(personaId);
  applyPersonaAccentTheme(personaId);
}

export function restoreProfilePersona(methodId: string | null) {
  applyThemePersona(resolveBudgetingPersonaId(methodId ?? undefined));
}

export async function setThemePersona(personaId: BudgetingPersonaId) {
  await authUseCases.setActiveMethod(personaId);
  applyThemePersona(personaId);
}
