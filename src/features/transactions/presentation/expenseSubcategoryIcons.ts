import type { ArthanaIconName } from "@/shared/components/icons";
import {
  isBuiltinExpenseSubcategory,
  type BuiltinExpenseSubcategory,
  type SelectableExpenseSubcategory,
} from "../domain/transactionConfig";

const EXPENSE_SUBCATEGORY_ICONS = {
  "food-and-drinks": "restaurant",
  transportation: "bus",
  groceries: "cart",
  bills: "documentText",
  health: "medkit",
  "other-needs": "grid",
  "dining-and-coffee": "coffee",
  entertainment: "headset",
  shopping: "shoppingBag",
  subscriptions: "refresh",
  "other-lifestyle": "grid",
} as const satisfies Record<BuiltinExpenseSubcategory, ArthanaIconName>;

export function getExpenseSubcategoryIcon(id: SelectableExpenseSubcategory): ArthanaIconName {
  return isBuiltinExpenseSubcategory(id) ? EXPENSE_SUBCATEGORY_ICONS[id] : "grid";
}
