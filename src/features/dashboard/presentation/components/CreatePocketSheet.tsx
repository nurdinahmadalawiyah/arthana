import { createCategoryPocket } from "../../data/categoryPocketRepository";
import { CATEGORY_DETAIL_MAP, type CategoryDetailData } from "../../domain/categoryDetailConfig";
import { POCKET_TYPE_ICONS } from "../../domain/categoryPocket";
import { usePocketPreviewStore } from "../store/pocketPreviewStore";
import { PocketFormSheet } from "./PocketFormSheet";

interface CreatePocketSheetProps {
  category: CategoryDetailData;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated: (categories: CategoryDetailData[]) => void;
}

export function CreatePocketSheet({
  category,
  isOpen,
  onOpenChange,
  onCreated,
}: CreatePocketSheetProps) {
  return (
    <PocketFormSheet
      mode="create"
      initialValues={{
        categoryIds: [category.id],
        name: "",
        type: "cash",
        balance: null,
        iconName: POCKET_TYPE_ICONS.cash,
      }}
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      onSave={async ({ balance, iconColor, ...values }) => {
        if (balance === null) return;
        const pocketId = await createCategoryPocket({ ...values, balance });
        if (iconColor && iconColor !== "default") {
          usePocketPreviewStore.getState().updatePocket(pocketId, { iconColor });
        }
      }}
      onSaved={(ids) => onCreated(ids.map((id) => CATEGORY_DETAIL_MAP[id]))}
    />
  );
}
