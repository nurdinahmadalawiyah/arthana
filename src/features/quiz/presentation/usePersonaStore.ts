import { create } from "zustand";
import type { BudgetingPersonaId } from "../domain/quizConfig";
import { DEFAULT_REVEAL_PERSONA } from "../domain/quizRevealConfig";

interface PersonaState {
  personaId: BudgetingPersonaId;
  setPersonaId: (personaId: BudgetingPersonaId) => void;
}

export const usePersonaStore = create<PersonaState>((set) => ({
  personaId: DEFAULT_REVEAL_PERSONA,
  setPersonaId: (personaId) => set({ personaId }),
}));
