import type { ArthanaIconName } from "@/shared/types/icon-name";

export const POCKET_TYPE_ICONS = {
  cash: "cash",
  bank: "bank",
  ewallet: "wallet",
  investment: "trendingUp",
  other: "card",
} as const satisfies Record<string, ArthanaIconName>;

export type PocketType = keyof typeof POCKET_TYPE_ICONS;

export const POCKET_TYPES = Object.keys(POCKET_TYPE_ICONS) as PocketType[];

export const POCKET_ICONS = [
  "cash",
  "bank",
  "wallet",
  "card",
  "shoppingBag",
  "coffee",
  "gift",
  "trendingUp",
  "restaurant",
  "bus",
  "medkit",
  "airplane",
  "laptop",
  "pieChart",
] as const satisfies readonly ArthanaIconName[];

export type PocketIcon = (typeof POCKET_ICONS)[number];

export const POCKET_ICON_COLORS = ["default", "orange", "blue", "green", "purple", "red"] as const;

export type PocketIconPreset = (typeof POCKET_ICON_COLORS)[number];
export type PocketIconHex = `#${string}`;
export type PocketIconColor = PocketIconPreset | PocketIconHex;

export function getPocketIcon(id: string, iconName?: PocketIcon | null): ArthanaIconName {
  if (iconName) return iconName;
  if (id.startsWith("cash") || id.startsWith("custom-")) return "wallet";
  return id.startsWith("ewallet") ? "bolt" : "shield";
}

export interface NewCategoryPocket {
  categoryIds: readonly string[];
  name: string;
  type: PocketType;
  balance: number;
  iconName: PocketIcon;
  iconColor?: PocketIconColor;
  iconImageBase64?: string | null;
}
