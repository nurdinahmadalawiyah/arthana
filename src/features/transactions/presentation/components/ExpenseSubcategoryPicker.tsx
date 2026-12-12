import { useState } from "react";
import { Pressable, ScrollView, Text, View, useWindowDimensions } from "react-native";
import { useTranslation } from "react-i18next";
import { useThemeColor } from "heroui-native/hooks";
import {
  ArthanaChip,
  ArthanaIcon,
  ArthanaIconBox,
  ArthanaSectionHeader,
  Chip,
} from "@/shared/components/ui";
import {
  EXPENSE_CATEGORIES,
  getExpenseSubcategories,
  type ExpenseCategory,
  type SelectableExpenseSubcategory,
} from "../../domain/transactionConfig";
import { getExpenseSubcategoryIcon } from "../expenseSubcategoryIcons";
import { useExpenseSubcategories } from "../hooks/useExpenseSubcategories";

type ExpenseSubcategoryPickerProps = {
  categoryIds?: readonly ExpenseCategory[];
  layout?: "grid" | "horizontal";
  onSelect: (id: SelectableExpenseSubcategory) => void;
} & (
  | { multiple?: false; value: SelectableExpenseSubcategory | null }
  | { multiple: true; value: readonly SelectableExpenseSubcategory[] }
);

export function ExpenseSubcategoryPicker(props: ExpenseSubcategoryPickerProps) {
  const { categoryIds = EXPENSE_CATEGORIES, layout = "grid", onSelect, multiple } = props;
  const { t } = useTranslation();
  const { customSubcategories, getLabel } = useExpenseSubcategories();
  const [foreground, accentForeground, defaultSoftForeground] = useThemeColor([
    "foreground",
    "accent-foreground",
    "default-soft-foreground",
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
    const icon = getExpenseSubcategoryIcon(id);
    const accessibilityRole = multiple ? "checkbox" : "radio";

    if (horizontal) {
      return (
        <ArthanaChip
          key={id}
          variant={selected ? "primary" : "secondary"}
          color={selected ? "accent" : "default"}
          size="sm"
          accessibilityRole={accessibilityRole}
          accessibilityLabel={label}
          accessibilityState={{ checked: selected }}
          hitSlop={{ top: 6, bottom: 6 }}
          onPress={() => onSelect(id)}
          className="min-h-8 shrink-0 gap-1.5 rounded-full px-2.5"
        >
          <ArthanaIcon
            name={icon}
            size={14}
            color={selected ? accentForeground : defaultSoftForeground}
          />
          <Chip.Label className="font-semibold" numberOfLines={1}>
            {label}
          </Chip.Label>
        </ArthanaChip>
      );
    }

    return (
      <Pressable
        key={id}
        accessibilityRole={accessibilityRole}
        accessibilityLabel={label}
        accessibilityState={{ checked: selected }}
        onPress={() => onSelect(id)}
        className={`min-h-22 flex-1 justify-between gap-2 rounded-2xl border bg-surface px-3 py-2.5 active:opacity-80 ${selected ? "border-accent" : "border-border"}`}
      >
        <View className="flex-row items-start justify-between gap-2">
          <ArthanaIconBox name={icon} size={18} className="h-9 w-9 rounded-xl" />
          {selected && <ArthanaIcon name="checkCircle" size={20} color={foreground} />}
        </View>
        <Text className="text-sm font-semibold text-foreground">{label}</Text>
      </Pressable>
    );
  }

  const groups = categoryIds.map((categoryId) => {
    const title = t(`transactions.filters.categories.${categoryId}`);
    const options = getExpenseSubcategories(categoryId, customSubcategories);

    return (
      <View
        key={categoryId}
        className="gap-2"
        role={multiple ? "group" : "radiogroup"}
        accessibilityLabel={title}
      >
        {categoryIds.length > 1 && <ArthanaSectionHeader title={title} className="px-1" />}
        {horizontal ? (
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
        ) : (
          <View className="-mx-1 flex-row flex-wrap">
            {options.map((id) => (
              <View key={id} className="px-1 pb-2" style={{ width: tileWidth }}>
                {renderTile(id)}
              </View>
            ))}
          </View>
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
      {groups}
    </View>
  );
}
