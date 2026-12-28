import { ArthanaResponsiveGrid } from "@/shared/components/layout/ArthanaResponsiveGrid";
import { useState } from "react";
import { ScrollView, View, useWindowDimensions } from "react-native";
import { useTranslation } from "react-i18next";
import { useThemeColor } from "heroui-native/hooks";
import {
  ArthanaIcon,
  ArthanaSectionHeader,
  ArthanaChoiceChip,
  ArthanaInlineFeedback,
  ArthanaLinkButton,
  ArthanaScrollShadow,
} from "@/shared/components/ui";
import {
  EXPENSE_CATEGORIES,
  getExpenseSubcategories,
  type ExpenseCategory,
  type SelectableExpenseSubcategory,
} from "../../domain/transactionConfig";
import { getExpenseSubcategoryIcon } from "../expenseSubcategoryIcons";
import { useExpenseSubcategories } from "../hooks/useExpenseSubcategories";
import { ExpenseSubcategoryCard } from "./ExpenseSubcategoryCard";

type ExpenseSubcategoryPickerProps = {
  categoryIds?: readonly ExpenseCategory[];
  layout?: "grid" | "horizontal";
  onSelect: (id: SelectableExpenseSubcategory) => void;
  onAddSubcategory?: (categoryId: ExpenseCategory) => void;
} & (
  | { multiple?: false; value: SelectableExpenseSubcategory | null }
  | { multiple: true; value: readonly SelectableExpenseSubcategory[] }
);

export function ExpenseSubcategoryPicker(props: ExpenseSubcategoryPickerProps) {
  const {
    categoryIds = EXPENSE_CATEGORIES,
    layout = "grid",
    onSelect,
    onAddSubcategory,
    multiple,
  } = props;
  const { t } = useTranslation();
  const { customSubcategories, getLabel, hasLoadError, retry } = useExpenseSubcategories();
  const [accentForeground, defaultSoftForeground, overlay] = useThemeColor([
    "accent-foreground",
    "default-soft-foreground",
    "overlay",
  ]);
  const { fontScale } = useWindowDimensions();
  const [gridWidth, setGridWidth] = useState(0);
  const horizontal = layout === "horizontal";
  const tileWidth =
    (gridWidth > 0 && gridWidth < 256) || fontScale >= 1.6
      ? "100%"
      : gridWidth >= 480 && fontScale <= 1.25
        ? "33.3333%"
        : "50%";

  function renderTile(id: SelectableExpenseSubcategory) {
    const label = getLabel(id);
    const selected = props.multiple ? props.value.includes(id) : props.value === id;
    const icon = getExpenseSubcategoryIcon(id, customSubcategories);
    const accessibilityRole = multiple ? "checkbox" : "radio";

    if (horizontal) {
      return (
        <ArthanaChoiceChip
          key={id}
          isSelected={selected}
          size="sm"
          selectionRole={accessibilityRole}
          accessibilityLabel={label}
          hitSlop={{ top: 6, bottom: 6 }}
          onPress={() => onSelect(id)}
          className="min-h-8 shrink-0 gap-1.5 rounded-full px-2.5"
        >
          <ArthanaIcon
            name={icon}
            size={14}
            color={selected ? accentForeground : defaultSoftForeground}
          />
          <ArthanaChoiceChip.Label className="font-semibold" numberOfLines={1}>
            {label}
          </ArthanaChoiceChip.Label>
        </ArthanaChoiceChip>
      );
    }

    return (
      <ExpenseSubcategoryCard
        label={label}
        icon={icon}
        selected={selected}
        accessibilityRole={accessibilityRole}
        onPress={() => onSelect(id)}
      />
    );
  }

  const groups = categoryIds.map((categoryId) => {
    const title = t(`transactions.filters.categories.${categoryId}`);
    const options = getExpenseSubcategories(categoryId, customSubcategories);
    const addLabel = t("dashboard.create_expense_category.title");

    return (
      <View
        key={categoryId}
        className="gap-2"
        role={multiple || (!horizontal && onAddSubcategory) ? "group" : "radiogroup"}
        accessibilityLabel={title}
      >
        {categoryIds.length > 1 && <ArthanaSectionHeader title={title} className="px-1" />}
        {horizontal ? (
          <ArthanaScrollShadow orientation="horizontal" className="grow-0" color={overlay}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              nestedScrollEnabled
              directionalLockEnabled
              keyboardShouldPersistTaps="handled"
              className="grow-0"
              contentContainerClassName="gap-2 py-1.5"
            >
              {options.map(renderTile)}
            </ScrollView>
          </ArthanaScrollShadow>
        ) : (
          <ArthanaResponsiveGrid>
            {options.map((id) => (
              <ArthanaResponsiveGrid.Item key={id} width={tileWidth}>
                {renderTile(id)}
              </ArthanaResponsiveGrid.Item>
            ))}
            {!multiple && onAddSubcategory && (
              <ArthanaResponsiveGrid.Item width={tileWidth}>
                <ExpenseSubcategoryCard
                  label={addLabel}
                  accessibilityLabel={`${addLabel}, ${title}`}
                  icon="add"
                  dashed
                  onPress={() => onAddSubcategory(categoryId)}
                />
              </ArthanaResponsiveGrid.Item>
            )}
          </ArthanaResponsiveGrid>
        )}
      </View>
    );
  });

  return (
    <View
      className={horizontal ? "w-full gap-4" : "w-full max-w-xl gap-5 self-center pb-1"}
      onLayout={
        horizontal ? undefined : ({ nativeEvent }) => setGridWidth(nativeEvent.layout.width)
      }
    >
      {hasLoadError && (
        <ArthanaInlineFeedback
          variant="error"
          action={
            <ArthanaLinkButton onPress={retry}>{t("transactions.add.retry")}</ArthanaLinkButton>
          }
        >
          {t("transactions.subcategory_load_error")}
        </ArthanaInlineFeedback>
      )}
      {groups}
    </View>
  );
}
