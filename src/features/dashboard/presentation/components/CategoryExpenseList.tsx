import { Fragment } from "react";
import { Text, View } from "react-native";
import { useTranslation } from "react-i18next";
import { getExpenseSubcategories } from "@/features/transactions/domain/transactionConfig";
import { EXPENSE_SUBCATEGORY_ICONS } from "@/features/transactions/presentation/expenseSubcategoryIcons";
import { ArthanaGroupedCard, ArthanaIconBox, ArthanaSectionHeader } from "@/shared/components/ui";

export function CategoryExpenseList({ categoryId }: { categoryId: string }) {
  const { t } = useTranslation();
  const subcategories = getExpenseSubcategories(categoryId);
  if (!subcategories.length) return null;

  return (
    <View className="gap-3">
      <ArthanaSectionHeader title={t("dashboard.category_detail.expense_categories")} />
      <ArthanaGroupedCard>
        {subcategories.map((id, index) => (
          <Fragment key={id}>
            {index > 0 && <ArthanaGroupedCard.Divider />}
            <View className="min-h-12 flex-row items-center gap-3 px-4 py-2">
              <ArthanaIconBox
                name={EXPENSE_SUBCATEGORY_ICONS[id]}
                size={17}
                className="h-8 w-8 rounded-xl"
              />
              <Text className="flex-1 text-sm font-semibold text-foreground">
                {t(`transactions.subcategories.${id}`)}
              </Text>
            </View>
          </Fragment>
        ))}
      </ArthanaGroupedCard>
    </View>
  );
}
