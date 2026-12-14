import { useRef, useState, type ComponentRef } from "react";
import { ScrollView } from "react-native";
import { useTranslation } from "react-i18next";
import { CreateExpenseSubcategorySheet } from "@/features/dashboard/presentation/components/CreateExpenseSubcategorySheet";
import { ArthanaBottomSheet, ArthanaSheetScrollView } from "@/shared/components/ui";
import { useResponsive } from "@/shared/hooks/useResponsive";
import type { ExpenseCategory, SelectableExpenseSubcategory } from "../../domain/transactionConfig";
import { ExpenseSubcategoryPicker } from "./ExpenseSubcategoryPicker";

type PickerAction =
  | { kind: "select"; id: SelectableExpenseSubcategory }
  | { kind: "create"; categoryId: ExpenseCategory };

export function TransactionCategorySheet({
  category,
  onDismissed,
}: {
  category: SelectableExpenseSubcategory | null;
  onDismissed: (selection: SelectableExpenseSubcategory | null) => void;
}) {
  const { t } = useTranslation();
  const { isTabletLayout } = useResponsive();
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const [isOpen, setIsOpen] = useState(true);
  const [creatingIn, setCreatingIn] = useState<ExpenseCategory | null>(null);
  const pending = useRef<PickerAction | null>(null);

  function closePicker(action: PickerAction) {
    if (!isOpen || pending.current) return;
    pending.current = action;
    setIsOpen(false);
  }

  function finishPickerDismissal() {
    const action = pending.current;
    if (action?.kind === "create") {
      setCreatingIn(action.categoryId);
    } else {
      onDismissed(action?.id ?? null);
    }
  }

  if (creatingIn) {
    return (
      <CreateExpenseSubcategorySheet
        categoryId={creatingIn}
        onDismissed={(createdId) => {
          if (createdId) {
            onDismissed(createdId);
            return;
          }
          pending.current = null;
          setCreatingIn(null);
          setIsOpen(true);
        }}
      />
    );
  }

  const picker = (
    <ExpenseSubcategoryPicker
      value={category}
      onSelect={(id) => closePicker({ kind: "select", id })}
      onAddSubcategory={(categoryId) => closePicker({ kind: "create", categoryId })}
    />
  );

  return (
    <ArthanaBottomSheet
      isOpen={isOpen}
      onOpenChange={setIsOpen}
      onDismissed={finishPickerDismissal}
      title={t("transactions.add.expense_category_question")}
      closeLabel={t("transactions.add.back_to_transaction")}
      compactCloseButton
      scrollableRef={scrollRef}
    >
      {isTabletLayout ? (
        picker
      ) : (
        <ArthanaSheetScrollView
          ref={scrollRef}
          showsVerticalScrollIndicator={false}
          className="shrink"
        >
          {picker}
        </ArthanaSheetScrollView>
      )}
    </ArthanaBottomSheet>
  );
}
