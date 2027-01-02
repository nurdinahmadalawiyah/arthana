import { useRef, useState } from "react";
import { Keyboard, View } from "react-native";
import { useTranslation } from "react-i18next";
import { logException } from "@/core/logger/logger";
import { getBudgetBucketLabelKey } from "@/features/budget/presentation/utils/budget-bucket-label";
import type { BudgetingPersonaId } from "@/shared/types/budgeting-persona";
import {
  CUSTOM_EXPENSE_SUBCATEGORY_ICONS,
  DEFAULT_EXPENSE_SUBCATEGORY_ICON,
  EXPENSE_SUBCATEGORY_NAME_LIMIT,
  getExpenseSubcategories,
  getExpenseSubcategoryNameKey,
  type CustomExpenseSubcategoryIcon,
  type CustomExpenseSubcategoryId,
  type ExpenseCategory,
} from "../../domain/transactionConfig";
import { useExpenseSubcategories } from "../hooks/useExpenseSubcategories";
import { addExpenseSubcategory } from "../store/expenseSubcategoryStore";
import {
  ArthanaBottomSheet,
  ArthanaButton,
  ArthanaIconPicker,
  ArthanaInlineFeedback,
  ArthanaTextField,
} from "@/shared/components/ui";

export function CreateExpenseSubcategorySheet({
  categoryId,
  budgetMethod,
  onDismissed,
}: {
  categoryId: ExpenseCategory;
  budgetMethod: BudgetingPersonaId;
  onDismissed: (createdId: CustomExpenseSubcategoryId | null) => void;
}) {
  const { t } = useTranslation();
  const { customSubcategories, getLabel } = useExpenseSubcategories();
  const savingRef = useRef(false);
  const createdId = useRef<CustomExpenseSubcategoryId | null>(null);
  const dismissedRef = useRef(false);
  const [isOpen, setIsOpen] = useState(true);
  const [name, setName] = useState("");
  const [iconName, setIconName] = useState<CustomExpenseSubcategoryIcon>(
    DEFAULT_EXPENSE_SUBCATEGORY_ICON
  );
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<"duplicate_name" | "save_error" | null>(null);
  const nameLabel = t("dashboard.create_expense_category.name");
  const nameKey = getExpenseSubcategoryNameKey(name);

  function close() {
    Keyboard.dismiss();
    setIsOpen(false);
  }

  function finishDismissal() {
    if (dismissedRef.current) return;
    dismissedRef.current = true;
    // A native swipe can finish while the insert is in flight. Wait for its result
    // before returning to the caller so a committed category is not lost from selection.
    if (!savingRef.current) onDismissed(createdId.current);
  }

  async function save() {
    if (!isOpen || !nameKey || savingRef.current || dismissedRef.current) return;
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
      } else setError("duplicate_name");
    } catch (error) {
      logException("[Transactions] create-subcategory", error);
      setError("save_error");
    } finally {
      savingRef.current = false;
      setIsSaving(false);
      if (dismissedRef.current) onDismissed(createdId.current);
    }
  }

  const form = (
    <View className="gap-4">
      <ArthanaTextField
        label={nameLabel}
        placeholder={t("dashboard.create_expense_category.name_placeholder")}
        isRequired
        isDisabled={isSaving || !isOpen}
        isInvalid={error === "duplicate_name"}
        errorMessage={
          error === "duplicate_name"
            ? t("dashboard.create_expense_category.duplicate_name")
            : undefined
        }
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
        isDisabled={isSaving || !isOpen}
        getIconLabel={(icon) => t(`dashboard.create_expense_category.icons.${icon}`)}
        onValueChange={setIconName}
      />
      {error === "save_error" && (
        <ArthanaInlineFeedback variant="error">
          {t("dashboard.create_expense_category.save_error")}
        </ArthanaInlineFeedback>
      )}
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
      description={t(getBudgetBucketLabelKey(budgetMethod, categoryId))}
      closeLabel={t("dashboard.create_expense_category.close")}
      avoidKeyboard
      scrollable
      footer={
        <ArthanaButton
          size="md"
          isDisabled={!nameKey || !isOpen}
          isLoading={isSaving}
          onPress={save}
        >
          {t("dashboard.create_expense_category.save")}
        </ArthanaButton>
      }
    >
      {form}
    </ArthanaBottomSheet>
  );
}
