import { useCallback, useRef, useState, type ComponentRef } from "react";
import { Keyboard, ScrollView, View } from "react-native";
import { useTranslation } from "react-i18next";
import { log } from "@/core/logger/logger";
import {
  CUSTOM_EXPENSE_SUBCATEGORY_ICONS,
  DEFAULT_EXPENSE_SUBCATEGORY_ICON,
  EXPENSE_SUBCATEGORY_NAME_LIMIT,
  getExpenseSubcategories,
  getExpenseSubcategoryNameKey,
  type CustomExpenseSubcategoryIcon,
  type CustomExpenseSubcategoryId,
  type ExpenseCategory,
} from "@/features/transactions/domain/transactionConfig";
import { useExpenseSubcategories } from "@/features/transactions/presentation/hooks/useExpenseSubcategories";
import { addExpenseSubcategory } from "@/features/transactions/presentation/store/expenseSubcategoryStore";
import {
  ArthanaBottomSheet,
  ArthanaButton,
  ArthanaIconPicker,
  ArthanaSheetScrollView,
  ArthanaTextField,
} from "@/shared/components/ui";
import { useResponsive } from "@/shared/hooks/useResponsive";

export function CreateExpenseSubcategorySheet({
  categoryId,
  onDismissed,
}: {
  categoryId: ExpenseCategory;
  onDismissed: (createdId: CustomExpenseSubcategoryId | null) => void;
}) {
  const { t } = useTranslation();
  const { isTabletLayout } = useResponsive();
  const { customSubcategories, getLabel } = useExpenseSubcategories();
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const savingRef = useRef(false);
  const createdId = useRef<CustomExpenseSubcategoryId | null>(null);
  const [isOpen, setIsOpen] = useState(true);
  const [name, setName] = useState("");
  const [iconName, setIconName] = useState<CustomExpenseSubcategoryIcon>(
    DEFAULT_EXPENSE_SUBCATEGORY_ICON
  );
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<"duplicate_name" | "save_error" | null>(null);
  const nameLabel = t("dashboard.create_expense_category.name");
  const nameKey = getExpenseSubcategoryNameKey(name);
  const finishDismissal = useCallback(() => onDismissed(createdId.current), [onDismissed]);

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
      const created = await addExpenseSubcategory(categoryId, name, iconName);
      if (created) {
        createdId.current = created.id;
        setIsOpen(false);
      } else {
        setError("duplicate_name");
      }
    } catch (error) {
      log.error("Failed to create expense category:", error);
      setError("save_error");
    } finally {
      savingRef.current = false;
      setIsSaving(false);
    }
  }

  const form = (
    <View className="gap-4">
      <ArthanaTextField
        label={nameLabel}
        isRequired
        isDisabled={isSaving}
        isInvalid={error === "duplicate_name"}
        errorMessage={error ? t(`dashboard.create_expense_category.${error}`) : undefined}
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
      <ArthanaIconPicker
        label={t("dashboard.create_expense_category.icon")}
        icons={CUSTOM_EXPENSE_SUBCATEGORY_ICONS}
        value={iconName}
        isDisabled={isSaving}
        getIconLabel={(icon) => t(`dashboard.create_expense_category.icons.${icon}`)}
        onValueChange={setIconName}
      />
    </View>
  );

  return (
    <ArthanaBottomSheet
      isOpen={isOpen}
      onOpenChange={(open) => {
        if (!open) close();
      }}
      onDismissed={finishDismissal}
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
