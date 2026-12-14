import { Fragment, useState } from "react";
import { Pressable, Text, View, useWindowDimensions } from "react-native";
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
  onAddPocket,
  layout = "list",
  showBalanceOnly = false,
  query = "",
}: {
  pockets: readonly CategorySubPocket[];
  onPressPocket: (pocket: CategorySubPocket) => void;
  onAddPocket?: () => void;
  layout?: "list" | "grid";
  showBalanceOnly?: boolean;
  query?: string;
}) {
  const { t } = useTranslation();
  const { width, fontScale } = useWindowDimensions();
  const [gridWidth, setGridWidth] = useState(0);
  const isGrid = layout === "grid";
  const singleColumn = width < 320 || fontScale >= 1.6;
  const compactGrid = isGrid && width >= 360 && fontScale < 1.3;
  const squareCards = isGrid && !singleColumn;
  const columns = compactGrid ? 4 : singleColumn ? 1 : 2;
  const tileWidth = `${100 / columns}%` as const;
  const cardWidth = gridWidth > 0 ? gridWidth / columns - 8 : compactGrid ? 80 : 136;
  const compactCardMinHeight = 92;
  // Reserve space for both text lines, padding, the icon gap, and borders.
  const compactIconLimit = Math.max(cardWidth, compactCardMinHeight) - 33 - 28 * fontScale;
  const iconBoxSize = Math.round(
    Math.max(20, Math.min(cardWidth * 0.38, compactGrid ? compactIconLimit : 48, 48))
  );
  const iconSize = Math.round(iconBoxSize * 0.6);
  const cardSize = squareCards
    ? { aspectRatio: 1, minHeight: compactGrid ? compactCardMinHeight : undefined }
    : undefined;
  const cardClassName = `w-full overflow-hidden rounded-xl border border-border bg-surface active:bg-default/40 ${squareCards ? "" : "min-h-20 flex-1"}`;
  const iconClassName = "shrink-0 rounded-full";
  const iconGapClassName = compactGrid ? "gap-1.5" : "gap-3";
  const titleClassName = `text-center font-semibold text-foreground ${compactGrid ? "text-[11px] leading-[14px]" : "text-sm"}`;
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

  const items = visiblePockets.map((pocket, index) => {
    const pocketEdits = edits[pocket.id];
    const name = pocketEdits?.name ?? pocket.name;
    const type = pocketEdits?.type ?? pocket.type;
    const meta = type ? t(`dashboard.create_pocket.types.${type}`) : pocket.fundingSource;
    const balance = pocketEdits?.balance ?? pocket.balance;
    const amount =
      showBalanceOnly && balance == null
        ? t("dashboard.pocket_detail.balance_unavailable")
        : formatRupiahDisplay(balance ?? pocket.spent, currencyPrefix);
    const openPocket = () => onPressPocket(pocket);
    const icon = (
      <PocketIconBox
        name={getPocketIcon(pocket.id, pocketEdits?.iconName ?? pocket.iconName)}
        color={pocketEdits?.iconColor ?? pocket.iconColor}
        size={isGrid ? iconSize : undefined}
        boxSize={isGrid ? iconBoxSize : undefined}
        className={isGrid ? iconClassName : undefined}
      />
    );
    const amountText = (
      <Text
        numberOfLines={squareCards ? 1 : undefined}
        adjustsFontSizeToFit={squareCards}
        minimumFontScale={compactGrid ? 0.65 : squareCards ? 0.75 : undefined}
        style={{ fontVariant: ["tabular-nums"] }}
        className={`font-bold text-foreground ${isGrid ? "text-center" : "text-right"} ${compactGrid ? "text-[11px] leading-[14px]" : "text-[15px]"}`}
      >
        {amount}
      </Text>
    );

    if (isGrid) {
      return (
        <View key={pocket.id} className="px-1 pb-2" style={{ width: tileWidth }}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${name}, ${amount}`}
            style={cardSize}
            className={cardClassName}
            onPress={openPocket}
          >
            <View
              className={`items-center justify-center ${iconGapClassName} ${squareCards ? "flex-1" : "grow"} ${compactGrid ? "px-1 py-1.5" : "p-3"}`}
            >
              {icon}
              <Text
                numberOfLines={compactGrid ? 1 : squareCards ? 2 : undefined}
                className={titleClassName}
              >
                {name}
              </Text>
            </View>
            <View className={`h-px bg-border ${compactGrid ? "mx-2" : "mx-3"}`} />
            <View className={compactGrid ? "px-1 py-1.5" : "px-3 py-2.5"}>{amountText}</View>
          </Pressable>
        </View>
      );
    }

    return (
      <Fragment key={pocket.id}>
        {index > 0 && <ArthanaGroupedCard.Divider />}
        <ArthanaGroupedCard.Row onPress={openPocket}>
          {icon}
          <View className="flex-1 flex-row items-center justify-between gap-2">
            <View className="min-w-0 flex-1 gap-0.5">
              <Text className="text-[15px] font-semibold text-foreground">{name}</Text>
              {meta && <Text className="text-sm text-muted">{meta}</Text>}
            </View>
            {amountText}
          </View>
          <ArthanaIcon name="chevronRight" size={16} color={mutedColor} />
        </ArthanaGroupedCard.Row>
      </Fragment>
    );
  });

  if (!isGrid) return <ArthanaGroupedCard>{items}</ArthanaGroupedCard>;

  const addLabel = t("dashboard.create_pocket.action");

  return (
    <View
      className="-mx-1 flex-row flex-wrap"
      onLayout={({ nativeEvent }) => setGridWidth(nativeEvent.layout.width)}
    >
      {items}
      {onAddPocket && (
        <View className="px-1 pb-2" style={{ width: tileWidth }}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={addLabel}
            style={cardSize}
            className={`${cardClassName} items-center justify-center ${iconGapClassName} border-dashed px-2 py-3`}
            onPress={onAddPocket}
          >
            <PocketIconBox
              name="add"
              size={iconSize}
              boxSize={iconBoxSize}
              className={iconClassName}
            />
            <Text className={titleClassName}>{addLabel}</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}
