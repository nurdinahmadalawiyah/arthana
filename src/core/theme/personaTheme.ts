import { Uniwind } from "uniwind";
import type { BudgetingPersonaId } from "@/features/quiz/domain/quizConfig";
import { PERSONA_REVEAL_CONFIG } from "@/features/quiz/domain/quizRevealConfig";

export function applyPersonaAccentTheme(personaId: BudgetingPersonaId) {
  const { palette } = PERSONA_REVEAL_CONFIG[personaId];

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

export function resetDefaultAccentTheme() {
  applyPersonaAccentTheme("kakeibo");
}
