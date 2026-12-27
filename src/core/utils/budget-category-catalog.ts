import type { ArthanaIconName } from "@/shared/types/icon-name";

export const SPENDING_CATEGORY_KEYS = ["essential-needs", "lifestyle-wants"] as const;
export const BUDGET_CATEGORY_KEYS = [...SPENDING_CATEGORY_KEYS, "saving-investing"] as const;
export type BudgetCategoryId = (typeof BUDGET_CATEGORY_KEYS)[number];

export interface BudgetCategory {
  id: BudgetCategoryId;
  name: string;
  titleKey: string;
  kind: "spending" | "saving";
  iconName: ArthanaIconName;
}

export const BUDGET_CATEGORY_CATALOG: Record<BudgetCategoryId, BudgetCategory> = {
  "essential-needs": {
    id: "essential-needs",
    name: "Kebutuhan",
    titleKey: "dashboard.pockets.categories.needs",
    kind: "spending",
    iconName: "transactionsOutline",
  },
  "lifestyle-wants": {
    id: "lifestyle-wants",
    name: "Gaya hidup",
    titleKey: "dashboard.pockets.categories.lifestyle",
    kind: "spending",
    iconName: "shoppingBag",
  },
  "saving-investing": {
    id: "saving-investing",
    name: "Tabungan & investasi",
    titleKey: "dashboard.pockets.categories.saving",
    kind: "saving",
    iconName: "trendingUp",
  },
};

export function getBudgetCategory(id?: string): BudgetCategory {
  return id && Object.hasOwn(BUDGET_CATEGORY_CATALOG, id)
    ? BUDGET_CATEGORY_CATALOG[id as BudgetCategoryId]
    : BUDGET_CATEGORY_CATALOG["essential-needs"];
}
