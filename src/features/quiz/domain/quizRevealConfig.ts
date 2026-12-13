import type { BudgetingPersonaId } from "./quizConfig";

export interface PersonaRevealPalette {
  primary: string;
  onPrimary: string;
  hover: string;
  secondary: string;
  softFill: string;
  ringStroke: string;
  chipBg: string;
}

export interface PersonaRevealConfig {
  id: BudgetingPersonaId;
  palette: PersonaRevealPalette;
  metricKeys: readonly [string, string, string];
}

export const DEFAULT_REVEAL_PERSONA: BudgetingPersonaId = "rule_50_30_20";

export const BUDGETING_METHOD_ORDER: readonly BudgetingPersonaId[] = [
  "rule_50_30_20",
  "kakeibo",
  "zero_based",
  "sinking_fund",
  "fire_mode",
];

export type ConfirmItemTone = "accent" | "warning" | "neutral";

export interface PersonaConfirmItemConfig {
  key: "item1" | "item2" | "item3";
  tone: ConfirmItemTone;
  barPercent?: number;
}

export const PERSONA_CONFIRM_ITEMS: Record<
  BudgetingPersonaId,
  readonly [PersonaConfirmItemConfig, PersonaConfirmItemConfig, PersonaConfirmItemConfig]
> = {
  rule_50_30_20: [
    { key: "item1", tone: "accent", barPercent: 50 },
    { key: "item2", tone: "neutral", barPercent: 30 },
    { key: "item3", tone: "warning", barPercent: 20 },
  ],
  kakeibo: [
    { key: "item1", tone: "accent" },
    { key: "item2", tone: "neutral" },
    { key: "item3", tone: "warning" },
  ],
  zero_based: [
    { key: "item1", tone: "accent" },
    { key: "item2", tone: "neutral" },
    { key: "item3", tone: "warning" },
  ],
  sinking_fund: [
    { key: "item1", tone: "accent" },
    { key: "item2", tone: "neutral" },
    { key: "item3", tone: "warning" },
  ],
  fire_mode: [
    { key: "item1", tone: "accent", barPercent: 70 },
    { key: "item2", tone: "neutral", barPercent: 20 },
    { key: "item3", tone: "warning", barPercent: 10 },
  ],
};

export const PERSONA_REVEAL_CONFIG: Record<BudgetingPersonaId, PersonaRevealConfig> = {
  rule_50_30_20: {
    id: "rule_50_30_20",
    palette: {
      primary: "#3B82F6",
      onPrimary: "#FFFFFF",
      hover: "#2563EB",
      secondary: "#93C5FD",
      softFill: "rgba(59, 130, 246, 0.14)",
      ringStroke: "rgba(59, 130, 246, 0.35)",
      chipBg: "rgba(59, 130, 246, 0.20)",
    },
    metricKeys: ["m1", "m2", "m3"],
  },
  kakeibo: {
    id: "kakeibo",
    palette: {
      primary: "#17C964",
      onPrimary: "#FFFFFF",
      hover: "#12A150",
      secondary: "#74DFA2",
      softFill: "rgba(23, 201, 100, 0.14)",
      ringStroke: "rgba(23, 201, 100, 0.35)",
      chipBg: "rgba(23, 201, 100, 0.20)",
    },
    metricKeys: ["m1", "m2", "m3"],
  },
  zero_based: {
    id: "zero_based",
    palette: {
      primary: "#F5A524",
      onPrimary: "#FFFFFF",
      hover: "#D97706",
      secondary: "#FCD34D",
      softFill: "rgba(245, 165, 36, 0.14)",
      ringStroke: "rgba(245, 165, 36, 0.35)",
      chipBg: "rgba(245, 165, 36, 0.20)",
    },
    metricKeys: ["m1", "m2", "m3"],
  },
  sinking_fund: {
    id: "sinking_fund",
    palette: {
      primary: "#6366F1",
      onPrimary: "#FFFFFF",
      hover: "#4F46E5",
      secondary: "#A5B4FC",
      softFill: "rgba(99, 102, 241, 0.14)",
      ringStroke: "rgba(99, 102, 241, 0.35)",
      chipBg: "rgba(99, 102, 241, 0.20)",
    },
    metricKeys: ["m1", "m2", "m3"],
  },
  fire_mode: {
    id: "fire_mode",
    palette: {
      primary: "#EF4444",
      onPrimary: "#FFFFFF",
      hover: "#DC2626",
      secondary: "#FCA5A5",
      softFill: "rgba(239, 68, 68, 0.14)",
      ringStroke: "rgba(239, 68, 68, 0.35)",
      chipBg: "rgba(239, 68, 68, 0.20)",
    },
    metricKeys: ["m1", "m2", "m3"],
  },
};

export function resolveBudgetingPersonaId(value?: string | string[]): BudgetingPersonaId {
  const candidate = Array.isArray(value) ? value[0] : value;
  if (candidate && Object.hasOwn(PERSONA_REVEAL_CONFIG, candidate)) {
    return candidate as BudgetingPersonaId;
  }
  return DEFAULT_REVEAL_PERSONA;
}
