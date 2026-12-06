import { Fragment } from "react";
import { Text, View } from "react-native";
import { useTranslation } from "react-i18next";
import { formatRupiahDisplay } from "@/core/utils/currency";
import { ArthanaGroupedCard, ArthanaIconBox } from "@/shared/components/ui";
import type { CategorySubPocket } from "../../domain/categoryDetailConfig";

export function CategoryPocketList({ pockets }: { pockets: readonly CategorySubPocket[] }) {
  const { t } = useTranslation();
  const currencyPrefix = t("dashboard.currency_prefix");

  return (
    <ArthanaGroupedCard>
      {pockets.map((pocket, index) => {
        const iconName =
          pocket.iconName ??
          (pocket.id.startsWith("cash") || pocket.id.startsWith("custom-")
            ? "wallet"
            : pocket.id.startsWith("ewallet")
              ? "bolt"
              : "shield");
        const meta = pocket.type
          ? t(`dashboard.create_pocket.types.${pocket.type}`)
          : pocket.fundingSource;
        const isBalance = pocket.balance != null;
        const amount = formatRupiahDisplay(pocket.balance ?? pocket.spent, currencyPrefix);

        return (
          <Fragment key={pocket.id}>
            {index > 0 && <ArthanaGroupedCard.Divider />}
            <ArthanaGroupedCard.Row>
              <ArthanaIconBox name={iconName} tone="neutral" />
              <View className="flex-1 flex-row items-center justify-between gap-2">
                <View className="flex-1 gap-0.5">
                  <Text className="text-[15px] font-semibold text-foreground">{pocket.name}</Text>
                  {meta && <Text className="text-sm text-muted">{meta}</Text>}
                </View>
                <View className="items-end">
                  {isBalance && (
                    <Text className="text-xs text-muted">
                      {t("dashboard.create_pocket.balance")}
                    </Text>
                  )}
                  <Text
                    style={{ fontVariant: ["tabular-nums"] }}
                    className="text-[15px] font-bold text-foreground"
                  >
                    {amount}
                  </Text>
                </View>
              </View>
            </ArthanaGroupedCard.Row>
          </Fragment>
        );
      })}
    </ArthanaGroupedCard>
  );
}
