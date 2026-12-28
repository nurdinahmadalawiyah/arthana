import type { BudgetingPersonaId } from "@/shared/types/budgeting-persona";

export interface PersonaPalette {
  primary: string;
  onPrimary: string;
  onPrimaryPill: string;
  onPrimaryPillPressed: string;
  onPrimaryButton: string;
  onPrimaryButtonPressed: string;
  onPrimaryAvatar: string;
  onPrimaryAvatarPressed: string;
  onPrimaryBorder: string;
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
    onPrimaryPill: "#326FD1",
    onPrimaryPillPressed: "#2D64BC",
    onPrimaryButton: "#2F68C5",
    onPrimaryButtonPressed: "#2A5EB1",
    onPrimaryAvatar: "#2F68C5",
    onPrimaryAvatarPressed: "#2A5EB1",
    onPrimaryBorder: "rgba(255, 255, 255, 0.15)",
    hover: "#2563EB",
    secondary: "#93C5FD",
    softFill: "rgba(59, 130, 246, 0.14)",
    ringStroke: "rgba(59, 130, 246, 0.35)",
    chipBg: "rgba(59, 130, 246, 0.20)",
  },
  kakeibo: {
    primary: "#17C964",
    onPrimary: "#FFFFFF",
    onPrimaryPill: "#0F8542",
    onPrimaryPillPressed: "#0E783B",
    onPrimaryButton: "#12A150",
    onPrimaryButtonPressed: "#109148",
    onPrimaryAvatar: "#0F8542",
    onPrimaryAvatarPressed: "#0E783B",
    onPrimaryBorder: "rgba(255, 255, 255, 0.15)",
    hover: "#12A150",
    secondary: "#74DFA2",
    softFill: "rgba(23, 201, 100, 0.14)",
    ringStroke: "rgba(23, 201, 100, 0.35)",
    chipBg: "rgba(23, 201, 100, 0.20)",
  },
  zero_based: {
    primary: "#F5A524",
    onPrimary: "#FFFFFF",
    onPrimaryPill: "#9D6A17",
    onPrimaryPillPressed: "#8D5F15",
    onPrimaryButton: "#BF811C",
    onPrimaryButtonPressed: "#AC7419",
    onPrimaryAvatar: "#9D6A17",
    onPrimaryAvatarPressed: "#8D5F15",
    onPrimaryBorder: "rgba(255, 255, 255, 0.15)",
    hover: "#D97706",
    secondary: "#FCD34D",
    softFill: "rgba(245, 165, 36, 0.14)",
    ringStroke: "rgba(245, 165, 36, 0.35)",
    chipBg: "rgba(245, 165, 36, 0.20)",
  },
  sinking_fund: {
    primary: "#6366F1",
    onPrimary: "#FFFFFF",
    onPrimaryPill: "#575AD4",
    onPrimaryPillPressed: "#4E51BF",
    onPrimaryButton: "#5154C6",
    onPrimaryButtonPressed: "#494CB2",
    onPrimaryAvatar: "#5154C6",
    onPrimaryAvatarPressed: "#494CB2",
    onPrimaryBorder: "rgba(255, 255, 255, 0.15)",
    hover: "#4F46E5",
    secondary: "#A5B4FC",
    softFill: "rgba(99, 102, 241, 0.14)",
    ringStroke: "rgba(99, 102, 241, 0.35)",
    chipBg: "rgba(99, 102, 241, 0.20)",
  },
  fire_mode: {
    primary: "#EF4444",
    onPrimary: "#FFFFFF",
    onPrimaryPill: "#CE3A3A",
    onPrimaryPillPressed: "#B93434",
    onPrimaryButton: "#BF3636",
    onPrimaryButtonPressed: "#AC3131",
    onPrimaryAvatar: "#BF3636",
    onPrimaryAvatarPressed: "#AC3131",
    onPrimaryBorder: "rgba(255, 255, 255, 0.15)",
    hover: "#DC2626",
    secondary: "#FCA5A5",
    softFill: "rgba(239, 68, 68, 0.14)",
    ringStroke: "rgba(239, 68, 68, 0.35)",
    chipBg: "rgba(239, 68, 68, 0.20)",
  },
};
