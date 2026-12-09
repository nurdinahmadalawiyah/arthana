import { Pressable, Text, View, useWindowDimensions } from "react-native";
import { useTranslation } from "react-i18next";
import { useThemeColor } from "heroui-native/hooks";
import { ArthanaIcon, ArthanaIconBox, ArthanaSectionHeader } from "@/shared/components/ui";
import {
  EXPENSE_CATEGORIES,
  getExpenseSubcategories,
  type SelectableExpenseSubcategory,
} from "../../domain/transactionConfig";
import { getExpenseSubcategoryIcon } from "../expenseSubcategoryIcons";
import { useExpenseSubcategories } from "../hooks/useExpenseSubcategories";

interface ExpenseSubcategoryPickerProps {
  value: SelectableExpenseSubcategory | null;
  onSelect: (id: SelectableExpenseSubcategory) => void;
}

export function ExpenseSubcategoryPicker({ value, onSelect }: ExpenseSubcategoryPickerProps) {
  const { t } = useTranslation();
  const { customSubcategories, getLabel } = useExpenseSubcategories();
  const foreground = useThemeColor("foreground");
  const { width, fontScale } = useWindowDimensions();
  const tileWidth =
    width < 300 || fontScale >= 1.6
      ? "100%"
      : width >= 768 && fontScale <= 1.25
        ? "33.3333%"
        : "50%";

  return (
    <View className="w-full max-w-xl gap-5 self-center pb-1">
      {EXPENSE_CATEGORIES.map((categoryId) => {
        const title = t(`transactions.filters.categories.${categoryId}`);
        const options = getExpenseSubcategories(categoryId, customSubcategories);

        return (
          <View key={categoryId} className="gap-2" role="radiogroup" accessibilityLabel={title}>
            <ArthanaSectionHeader title={title} className="px-1" />
            <View className="-mx-1 flex-row flex-wrap">
              {options.map((id) => {
                const label = getLabel(id);
                const selected = value === id;

                return (
                  <View key={id} className="px-1 pb-2" style={{ width: tileWidth }}>
                    <Pressable
                      accessibilityRole="radio"
                      accessibilityLabel={label}
                      accessibilityState={{ checked: selected }}
                      onPress={() => onSelect(id)}
                      className={`min-h-22 flex-1 justify-between gap-2 rounded-2xl border bg-surface px-3 py-2.5 active:opacity-80 ${selected ? "border-accent" : "border-border"}`}
                    >
                      <View className="flex-row items-start justify-between gap-2">
                        <ArthanaIconBox
                          name={getExpenseSubcategoryIcon(id)}
                          size={18}
                          className="h-9 w-9 rounded-xl"
                        />
                        {selected && (
                          <ArthanaIcon name="checkCircle" size={20} color={foreground} />
                        )}
                      </View>
                      <Text className="text-sm font-semibold text-foreground">{label}</Text>
                    </Pressable>
                  </View>
                );
              })}
            </View>
          </View>
        );
      })}
    </View>
  );
}
