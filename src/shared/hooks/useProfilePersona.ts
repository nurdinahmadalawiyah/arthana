import { createContext, useContext } from "react";
import { resolveProfilePersona } from "@/shared/types/budgeting-persona";

export const ProfilePersonaContext = createContext(resolveProfilePersona(null));

export function useProfilePersona() {
  return useContext(ProfilePersonaContext);
}
