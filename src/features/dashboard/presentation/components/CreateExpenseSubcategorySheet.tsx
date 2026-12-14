import { useRef, useState, type ComponentRef } from "react";
import { Keyboard, ScrollView, Text } from "react-native";
import { useTranslation } from "react-i18next";
import { Input } from "heroui-native/input";
import { Label } from "heroui-native/label";
import { TextField } from "heroui-native/text-field";
import { log } from "@/core/logger/logger";
import {
  EXPENSE_SUBCATEGORY_NAME_LIMIT,
  getExpenseSubcategories,
  getExpenseSubcategoryNameKey,
  type ExpenseCategory,
} from "@/features/transactions/domain/transactionConfig";
import { useExpenseSubcategories } from "@/features/transactions/presentation/hooks/useExpenseSubcategories";
import { addExpenseSubcategory } from "@/features/transactions/presentation/store/expenseSubcategoryStore";
import { ArthanaBottomSheet, ArthanaButton, ArthanaSheetScrollView } from "@/shared/components/ui";
import { useResponsive } from "@/shared/hooks/useResponsive";

export function CreateExpenseSubcategorySheet({
  categoryId,
  onDismissed,
}: {
  categoryId: ExpenseCategory;
  onDismissed: () => void;
}) {
  const { t } = useTranslation();
  const { isTabletLayout } = useResponsive();
  const { customSubcategories, getLabel } = useExpenseSubcategories();
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const savingRef = useRef(false);
  const [isOpen, setIsOpen] = useState(true);
  const [name, setName] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<"duplicate_name" | "save_error" | null>(null);
  const nameLabel = t("dashboard.create_expense_category.name");
  const nameKey = getExpenseSubcategoryNameKey(name);

  function close() {
    Keyboard.dismiss();
    setIsOpen(false);
  }

  async function save() {
    if (!isOpen || !nameKey || savingRef.current) return;
    const isDuplicate = getExpenseSubcategories(categoryId, customSubcategories).some(
      (id) => getExpenseSubcategoryNameKey(getLabel(id)) === nameKey
    );
    if (isDuplicate) {
      setError("duplicate_name");
      return;
    }

    savingRef.current = true;
    Keyboard.dismiss();
    setIsSaving(true);
    setError(null);
    try {
      const created = await addExpenseSubcategory(categoryId, name);
      if (created) setIsOpen(false);
      else setError("duplicate_name");
    } catch (error) {
      log.error("Failed to create expense category:", error);
      setError("save_error");
    } finally {
      savingRef.current = false;
      setIsSaving(false);
    }
  }

  const form = (
    <TextField
      className="gap-2"
      isRequired
      isDisabled={isSaving}
      isInvalid={error === "duplicate_name"}
    >
      <Label>{nameLabel}</Label>
      <Input
        variant="secondary"
        accessibilityLabel={nameLabel}
        autoCapitalize="sentences"
        maxLength={EXPENSE_SUBCATEGORY_NAME_LIMIT}
        value={name}
        onChangeText={(value) => {
          setName(value);
          setError(null);
        }}
        returnKeyType="done"
        onSubmitEditing={save}
      />
      {error && (
        <Text
          accessibilityRole="alert"
          accessibilityLiveRegion="polite"
          className="text-sm text-danger"
        >
          {t(`dashboard.create_expense_category.${error}`)}
        </Text>
      )}
    </TextField>
  );

  return (
    <ArthanaBottomSheet
      isOpen={isOpen}
      onOpenChange={(open) => {
        if (!open) close();
      }}
      onDismissed={onDismissed}
      title={t("dashboard.create_expense_category.title")}
      description={t(`transactions.filters.categories.${categoryId}`)}
      closeLabel={t("dashboard.create_expense_category.close")}
      compactCloseButton
      avoidKeyboard
      scrollableRef={scrollRef}
      footer={
        <ArthanaButton size="md" isDisabled={!nameKey || isSaving || !isOpen} onPress={save}>
          {t(`dashboard.create_expense_category.${isSaving ? "saving" : "save"}`)}
        </ArthanaButton>
      }
    >
      {isTabletLayout ? (
        form
      ) : (
        <ArthanaSheetScrollView
          ref={scrollRef}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          className="shrink"
        >
          {form}
        </ArthanaSheetScrollView>
      )}
    </ArthanaBottomSheet>
  );
}
