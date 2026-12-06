import type { ArthanaIconName } from "@/shared/components/icons";

export const POCKET_TYPE_ICONS = {
  cash: "cash",
  bank: "bank",
  ewallet: "wallet",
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
] as const satisfies readonly ArthanaIconName[];

export type PocketIcon = (typeof POCKET_ICONS)[number];

export interface NewCategoryPocket {
  categoryIds: readonly string[];
  name: string;
  type: PocketType;
  balance: number;
  iconName: PocketIcon;
}
