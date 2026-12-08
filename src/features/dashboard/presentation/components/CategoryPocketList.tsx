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
  showBalanceOnly = false,
  query = "",
}: {
  pockets: readonly CategorySubPocket[];
  onPressPocket: (pocket: CategorySubPocket) => void;
  showBalanceOnly?: boolean;
  query?: string;
}) {
  const { t } = useTranslation();
  const mutedColor = useThemeColor("muted");
  const currencyPrefix = t("dashboard.currency_prefix");
  const edits = usePocketPreviewStore((state) => state.edits);
  const term = query.trim().toLowerCase();
  const visiblePockets = term
    ? pockets.filter((pocket) =>
        (edits[pocket.id]?.name ?? pocket.name).toLowerCase().includes(term)
      )
    : pockets;

  if (term && visiblePockets.length === 0) {
    return (
      <Text accessibilityLiveRegion="polite" className="px-1 py-4 text-center text-sm text-muted">
        {t("search.no_pockets")}
      </Text>
    );
  }

  return (
    <ArthanaGroupedCard>
      {visiblePockets.map((pocket, index) => {
        const pocketEdits = edits[pocket.id];
        const type = pocketEdits?.type ?? pocket.type;
        const meta = type ? t(`dashboard.create_pocket.types.${type}`) : pocket.fundingSource;
        const balance = pocketEdits?.balance ?? pocket.balance;
        const amount =
          showBalanceOnly && balance == null
            ? t("dashboard.pocket_detail.balance_unavailable")
            : formatRupiahDisplay(balance ?? pocket.spent, currencyPrefix);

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
                  <Text className="text-[15px] font-semibold text-foreground">
                    {pocketEdits?.name ?? pocket.name}
                  </Text>
                  {meta && <Text className="text-sm text-muted">{meta}</Text>}
                </View>
                <Text
                  style={{ fontVariant: ["tabular-nums"] }}
                  className="text-right text-[15px] font-bold text-foreground"
                >
                  {amount}
                </Text>
              </View>
              <ArthanaIcon name="chevronRight" size={16} color={mutedColor} />
            </ArthanaGroupedCard.Row>
          </Fragment>
        );
      })}
    </ArthanaGroupedCard>
  );
}
