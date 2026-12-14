import { useRef, useState, type ComponentRef } from "react";
import { ScrollView } from "react-native";
import { useTranslation } from "react-i18next";
import { ArthanaBottomSheet, ArthanaButton, ArthanaSheetScrollView } from "@/shared/components/ui";
import type { SelectableExpenseSubcategory } from "../../domain/transactionConfig";
import { ExpenseSubcategoryPicker } from "./ExpenseSubcategoryPicker";

export function TransactionCategorySheet({
  category,
  onDismissed,
}: {
  category: SelectableExpenseSubcategory | null;
  onDismissed: (selection: SelectableExpenseSubcategory | null) => void;
}) {
  const { t } = useTranslation();
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const [isOpen, setIsOpen] = useState(true);
  const pending = useRef<SelectableExpenseSubcategory | null>(null);

  function select(value: SelectableExpenseSubcategory) {
    if (!isOpen || pending.current) return;
    pending.current = value;
    setIsOpen(false);
  }

  return (
    <ArthanaBottomSheet
      isOpen={isOpen}
      onOpenChange={setIsOpen}
      onDismissed={() => onDismissed(pending.current)}
      title={t("transactions.add.expense_category_question")}
      tabletPresentation="bottom-sheet"
      scrollableRef={scrollRef}
      footer={
        <ArthanaButton
          variant="danger-soft"
          size="md"
          className="max-w-xl self-center"
          onPress={() => setIsOpen(false)}
        >
          {t("transactions.add.back_to_transaction")}
        </ArthanaButton>
      }
    >
      <ArthanaSheetScrollView
        ref={scrollRef}
        nestedScrollEnabled
        showsVerticalScrollIndicator={false}
        className="shrink"
      >
        <ExpenseSubcategoryPicker value={category} onSelect={select} />
      </ArthanaSheetScrollView>
    </ArthanaBottomSheet>
  );
}
