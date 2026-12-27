import type { BudgetingPersonaId } from "@/shared/types/budgeting-persona";

export interface PersonaPalette {
  primary: string;
  onPrimary: string;
  hover: string;
  secondary: string;
  softFill: string;
  ringStroke: string;
  chipBg: string;
}

export const PERSONA_PALETTES: Record<BudgetingPersonaId, PersonaPalette> = {
  rule_50_30_20: {
    primary: "#3B82F6",
    onPrimary: "#FFFFFF",
    hover: "#2563EB",
    secondary: "#93C5FD",
    softFill: "rgba(59, 130, 246, 0.14)",
    ringStroke: "rgba(59, 130, 246, 0.35)",
    chipBg: "rgba(59, 130, 246, 0.20)",
  },
  kakeibo: {
    primary: "#17C964",
    onPrimary: "#FFFFFF",
    hover: "#12A150",
    secondary: "#74DFA2",
    softFill: "rgba(23, 201, 100, 0.14)",
    ringStroke: "rgba(23, 201, 100, 0.35)",
    chipBg: "rgba(23, 201, 100, 0.20)",
  },
  zero_based: {
    primary: "#F5A524",
    onPrimary: "#FFFFFF",
    hover: "#D97706",
    secondary: "#FCD34D",
    softFill: "rgba(245, 165, 36, 0.14)",
    ringStroke: "rgba(245, 165, 36, 0.35)",
    chipBg: "rgba(245, 165, 36, 0.20)",
  },
  sinking_fund: {
    primary: "#6366F1",
    onPrimary: "#FFFFFF",
    hover: "#4F46E5",
    secondary: "#A5B4FC",
    softFill: "rgba(99, 102, 241, 0.14)",
    ringStroke: "rgba(99, 102, 241, 0.35)",
    chipBg: "rgba(99, 102, 241, 0.20)",
  },
  fire_mode: {
    primary: "#EF4444",
    onPrimary: "#FFFFFF",
    hover: "#DC2626",
    secondary: "#FCA5A5",
    softFill: "rgba(239, 68, 68, 0.14)",
    ringStroke: "rgba(239, 68, 68, 0.35)",
    chipBg: "rgba(239, 68, 68, 0.20)",
  },
};
