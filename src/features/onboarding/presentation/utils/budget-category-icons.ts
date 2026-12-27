import type { ArthanaIconName } from "@/shared/components/icons";
import type { BudgetingPersonaId } from "@/shared/types/budgeting-persona";
import type { BudgetBucketTemplate } from "@/features/budget/domain/autoBudgetConfig";

export const BUDGET_CATEGORY_ICONS = {
  rule_50_30_20: { bucket1: "homeOutline", bucket2: "shoppingBag", bucket3: "trendingUp" },
  kakeibo: { bucket1: "homeOutline", bucket2: "shoppingBag", bucket3: "goldOutline" },
  zero_based: { bucket1: "transactionsOutline", bucket2: "cart", bucket3: "goalsOutline" },
  sinking_fund: { bucket1: "homeOutline", bucket2: "goalsOutline", bucket3: "shoppingBag" },
  fire_mode: { bucket1: "trendingUp", bucket2: "homeOutline", bucket3: "shoppingBag" },
} satisfies Record<BudgetingPersonaId, Record<BudgetBucketTemplate["key"], ArthanaIconName>>;
