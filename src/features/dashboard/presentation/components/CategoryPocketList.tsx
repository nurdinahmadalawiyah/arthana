import { Fragment } from "react";
import { Text, View } from "react-native";
import { useThemeColor } from "heroui-native/hooks";
import { useTranslation } from "react-i18next";
import { formatRupiahDisplay } from "@/core/utils/currency";
import { ArthanaGroupedCard, ArthanaIcon } from "@/shared/components/ui";
import type { CategorySubPocket } from "../../domain/categoryDetailConfig";
import { getPocketIcon } from "../../domain/categoryPocket";
import { usePocketPreviewStore } from "../store/pocketPreviewStore";
import { PocketIconBox } from "./PocketIconBox";

export function CategoryPocketList({
  pockets,
  onPressPocket,
}: {
  pockets: readonly CategorySubPocket[];
  onPressPocket: (pocket: CategorySubPocket) => void;
}) {
  const { t } = useTranslation();
  const mutedColor = useThemeColor("muted");
  const currencyPrefix = t("dashboard.currency_prefix");
  const edits = usePocketPreviewStore((state) => state.edits);

  return (
    <ArthanaGroupedCard>
      {pockets.map((pocket, index) => {
        const pocketEdits = edits[pocket.id];
        const meta = pocket.type
          ? t(`dashboard.create_pocket.types.${pocket.type}`)
          : pocket.fundingSource;
        const isBalance = pocket.balance != null;
        const amount = formatRupiahDisplay(pocket.balance ?? pocket.spent, currencyPrefix);

        return (
          <Fragment key={pocket.id}>
            {index > 0 && <ArthanaGroupedCard.Divider />}
            <ArthanaGroupedCard.Row onPress={() => onPressPocket(pocket)}>
              <PocketIconBox
                name={getPocketIcon(pocket.id, pocketEdits?.iconName ?? pocket.iconName)}
                color={pocketEdits?.iconColor ?? pocket.iconColor}
              />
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
              <ArthanaIcon name="chevronRight" size={16} color={mutedColor} />
            </ArthanaGroupedCard.Row>
          </Fragment>
        );
      })}
    </ArthanaGroupedCard>
  );
}
