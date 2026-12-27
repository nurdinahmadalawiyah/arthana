import { Uniwind } from "uniwind";
import { resolveProfilePersona, type BudgetingPersonaId } from "@/shared/types/budgeting-persona";
import { PERSONA_PALETTES } from "./persona-palettes";

export function applyPersonaAccentTheme(personaId: BudgetingPersonaId) {
  const palette = PERSONA_PALETTES[personaId];

  const accentVars = {
    "--accent": palette.primary,
    "--accent-foreground": palette.onPrimary,
    "--color-accent": palette.primary,
    "--color-accent-foreground": palette.onPrimary,
    "--color-accent-hover": palette.hover,
    "--color-accent-soft": palette.softFill,
    "--color-accent-soft-foreground": palette.primary,
    "--color-accent-soft-hover": palette.chipBg,
    "--focus": palette.primary,
  };

  Uniwind.updateCSSVariables("dark", accentVars);
  Uniwind.updateCSSVariables("light", accentVars);
}

export function restoreProfilePersona(methodId: string | null): void {
  applyPersonaAccentTheme(resolveProfilePersona(methodId));
}
