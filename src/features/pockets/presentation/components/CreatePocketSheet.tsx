import { useFinanceStore } from "@/features/finance/presentation";
import { getBudgetCategory, type BudgetCategory } from "@/core/utils/budget-category-catalog";
import { POCKET_TYPE_ICONS } from "../../domain/pocket-config";
import { PocketFormSheet } from "./PocketFormSheet";

interface CreatePocketSheetProps {
  category?: BudgetCategory;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated: (categories: BudgetCategory[]) => void;
}

export function CreatePocketSheet({
  category,
  isOpen,
  onOpenChange,
  onCreated,
}: CreatePocketSheetProps) {
  const createPocket = useFinanceStore((state) => state.createPocket);
  return (
    <PocketFormSheet
      mode="create"
      initialValues={{
        categoryIds: category ? [category.id] : [],
        name: "",
        type: "cash",
        balance: null,
        iconName: POCKET_TYPE_ICONS.cash,
      }}
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      onSave={async ({ balance, ...values }) => {
        if (balance === null) return;
        await createPocket({ ...values, balance });
      }}
      onSaved={(ids) => onCreated(ids.map(getBudgetCategory))}
    />
  );
}
