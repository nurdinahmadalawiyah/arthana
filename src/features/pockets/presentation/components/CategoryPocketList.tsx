import { ArthanaPressableSurface } from "@/shared/components/ui/ArthanaPressableSurface";
import { normalizeSearchText } from "@/core/utils/search";
import { ArthanaResponsiveGrid } from "@/shared/components/layout/ArthanaResponsiveGrid";
import { ArthanaEmptyState } from "@/shared/components/ui/ArthanaEmptyState";
import { Fragment, useState } from "react";
import { Text, View, useWindowDimensions } from "react-native";
import { useThemeColor } from "heroui-native/hooks";
import { useTranslation } from "react-i18next";
import { getPocketDisplay } from "../models/pocket-display";
import { ArthanaGroupedCard, ArthanaIcon } from "@/shared/components/ui";
import type { PocketEntity } from "@/features/pockets/domain/entities/pocket-entity";
import { getPocketIcon } from "@/features/pockets/domain/pocket-config";
import { PocketIconBox } from "@/features/pockets/presentation/components/PocketIconBox";
import { PocketMiniCard } from "./PocketWalletCard";

export function CategoryPocketList({
  pockets,
  onPressPocket,
  onAddPocket,
  layout = "list",
  query = "",
  emptyLabel,
}: {
  pockets: readonly PocketEntity[];
  onPressPocket: (pocket: PocketEntity) => void;
  onAddPocket?: () => void;
  layout?: "list" | "grid" | "mini";
  query?: string;
  emptyLabel?: string;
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
  // Reserve space for both text lines, padding, and the divider in the smallest square cards.
  const compactIconLimit = cardWidth - 23 - 28 * Math.max(1, fontScale);
  const iconBoxSize = Math.round(
    Math.max(20, Math.min(cardWidth * 0.38, compactGrid ? compactIconLimit : 48, 48))
  );
  const iconSize = Math.round(iconBoxSize * 0.6);
  const cardSize = squareCards ? { aspectRatio: 1 } : undefined;
  const cardClassName = `w-full overflow-hidden rounded-xl border border-border bg-surface active:bg-default/40 ${squareCards ? "" : "min-h-20 flex-1"}`;
  const iconClassName = `shrink-0 ${compactGrid ? "rounded-md" : "rounded-lg"}`;
  const iconGapClassName = compactGrid ? "gap-1" : "gap-2";
  const titleClassName = `text-center font-semibold text-foreground ${compactGrid ? "text-[11px] leading-[14px]" : "text-sm"}`;
  const mutedColor = useThemeColor("muted");
  const currencyPrefix = t("dashboard.currency_prefix");
  const term = normalizeSearchText(query);
  const visiblePockets = term
    ? pockets.filter((pocket) => normalizeSearchText(pocket.name).includes(term))
    : pockets;

  const emptyTitle = term ? t("search.no_pockets") : emptyLabel;
  if (emptyTitle && visiblePockets.length === 0) {
    return (
      <ArthanaEmptyState
        variant="inline"
        accessibilityLiveRegion="polite"
        className="px-1 py-4"
        title={emptyTitle}
      />
    );
  }

  if (layout === "mini") {
    return (
      <View className="gap-2.5">
        {visiblePockets.map((pocket) => (
          <PocketMiniCard key={pocket.id} pocket={pocket} onPressPocket={onPressPocket} />
        ))}
      </View>
    );
  }

  const items = visiblePockets.map((pocket, index) => {
    const current = pocket;
    const { name, amount } = getPocketDisplay(
      current,
      currencyPrefix,
      t("dashboard.pocket_detail.balance_unavailable")
    );
    const type = current.type;
    const meta = type ? t(`dashboard.create_pocket.types.${type}`) : pocket.fundingSource;
    const openPocket = () => onPressPocket(pocket);
    const icon = (
      <PocketIconBox
        name={getPocketIcon(pocket.id, current.iconName)}
        imageBase64={current.iconImageBase64}
        color={current.iconColor}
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
        className={`font-bold text-foreground ${isGrid ? "text-center" : "text-right"} ${compactGrid ? "text-[11px] leading-3.5" : "text-[15px]"}`}
      >
        {amount}
      </Text>
    );

    if (isGrid) {
      return (
        <ArthanaResponsiveGrid.Item key={pocket.id} width={tileWidth} className="pb-2">
          <ArthanaPressableSurface
            accessibilityRole="button"
            accessibilityLabel={`${name}, ${amount}`}
            style={cardSize}
            className={cardClassName}
            onPress={openPocket}
          >
            <View
              className={`items-center justify-center ${iconGapClassName} ${squareCards ? "flex-1" : "grow"} ${compactGrid ? "px-1 py-0.5" : "p-2"}`}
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
          </ArthanaPressableSurface>
        </ArthanaResponsiveGrid.Item>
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
    <ArthanaResponsiveGrid onLayout={({ nativeEvent }) => setGridWidth(nativeEvent.layout.width)}>
      {items}
      {onAddPocket && (
        <ArthanaResponsiveGrid.Item width={tileWidth} className="pb-2">
          <ArthanaPressableSurface
            accessibilityRole="button"
            accessibilityLabel={addLabel}
            style={cardSize}
            className={`${cardClassName} items-center justify-center ${iconGapClassName} border-dashed px-1 py-2`}
            onPress={onAddPocket}
          >
            <PocketIconBox
              name="add"
              size={iconSize}
              boxSize={iconBoxSize}
              className={iconClassName}
            />
            <Text className={titleClassName}>{addLabel}</Text>
          </ArthanaPressableSurface>
        </ArthanaResponsiveGrid.Item>
      )}
    </ArthanaResponsiveGrid>
  );
}
