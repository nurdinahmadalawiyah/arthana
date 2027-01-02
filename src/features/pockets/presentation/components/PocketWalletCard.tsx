import { LinearGradient } from "expo-linear-gradient";
import { useThemeColor } from "heroui-native/hooks";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { StyleSheet, Text, View, type ColorValue } from "react-native";
import Animated, {
  Easing,
  Extrapolation,
  interpolate,
  useAnimatedStyle,
  useDerivedValue,
  type SharedValue,
} from "react-native-reanimated";
import { useUniwind } from "uniwind";
import { BUDGET_CATEGORY_CATALOG } from "@/core/utils/budget-category-catalog";
import { getBudgetCategoryIds } from "@/features/budget/domain/autoBudgetConfig";
import { useBudgetPeriodMethod } from "@/features/budget/presentation/hooks/useBudgetPeriodMethod";
import { getBudgetBucketLabelKey } from "@/features/budget/presentation/utils/budget-bucket-label";
import {
  ArthanaCard,
  ArthanaChip,
  ArthanaIcon,
  ArthanaListRow,
  ArthanaPressableSurface,
  arthanaTypography,
} from "@/shared/components/ui";
import type { PocketEntity } from "../../domain/entities/pocket-entity";
import { getPocketIcon, type PocketIconPreset, type PocketType } from "../../domain/pocket-config";
import { usePocketImageTint } from "../hooks/usePocketImageTint";
import { getPocketDisplay } from "../models/pocket-display";
import { PocketIconBox, usePocketIconColors } from "./PocketIconBox";

const DEFAULT_TINT = {
  bank: "blue",
  cash: "green",
  ewallet: "purple",
  investment: "green",
  other: "orange",
} satisfies Record<PocketType, PocketIconPreset>;

export const WALLET_OVERLAP = 24;
const EXPANDED_CARD_OVERLAP = 24;
const EXPANDED_COVER_OVERLAP = 32;
const CARD_RISE_DISTANCE = 32;
const unfold = Easing.inOut(Easing.cubic);

// Cast the shadow from the outer frame so the clipped card content cannot cut it off.
export function usePocketCardShadow() {
  const { theme } = useUniwind();
  return {
    boxShadow: [
      {
        offsetX: 0,
        offsetY: -4,
        blurRadius: 8,
        spreadDistance: -3,
        color: theme === "dark" ? "rgba(0, 0, 0, 0.32)" : "rgba(0, 0, 0, 0.15)",
      },
    ],
  };
}

export function usePocketCardReveal(progress: SharedValue<number>, index: number) {
  // Cap the stagger so large wallets finish opening in the same amount of time.
  const delay = Math.min(index, 4) * 0.06;
  return useDerivedValue(() =>
    unfold(interpolate(progress.get(), [delay, delay + 0.76], [0, 1], Extrapolation.CLAMP))
  );
}

function usePocketCardAppearance(pocket: PocketEntity) {
  const { t } = useTranslation();
  const accent = useThemeColor("accent");
  const { name, amount } = getPocketDisplay(
    pocket,
    t("dashboard.currency_prefix"),
    t("dashboard.pocket_detail.balance_unavailable")
  );
  const icon = getPocketIcon(pocket.id, pocket.iconName);
  const color =
    pocket.iconColor && pocket.iconColor !== "default"
      ? pocket.iconColor
      : DEFAULT_TINT[pocket.type ?? "other"];
  const { iconColor } = usePocketIconColors(color);
  const imageTint = usePocketImageTint(pocket.iconImageBase64);
  const type = pocket.type
    ? t(`dashboard.create_pocket.types.${pocket.type}`)
    : pocket.fundingSource;
  return { icon, color, tint: imageTint ?? iconColor ?? accent, name, amount, type };
}

function PocketCardSurface({
  variant = "stack",
  height,
  tint,
  children,
}: {
  tint: ColorValue;
  children: ReactNode;
} & ({ variant: "mini" | "detail"; height?: never } | { variant?: "stack"; height: number })) {
  const surface = useThemeColor("surface");
  const mini = variant === "mini";
  const edgeStyle = {
    stack: "rounded-b-none shadow-none",
    mini: "rounded-[18px] shadow-sm",
    detail: "z-10 shadow-sm",
  }[variant];
  return (
    <ArthanaCard className={`overflow-hidden border-0 p-0 ${edgeStyle}`} style={{ height }}>
      <LinearGradient
        pointerEvents="none"
        colors={[tint, surface]}
        start={{ x: mini ? 0 : 0.1, y: 0 }}
        end={{ x: mini ? 0.88 : 1, y: 1 }}
        style={[StyleSheet.absoluteFill, { opacity: mini ? 0.14 : 0.22 }]}
      />
      <View
        aria-hidden
        pointerEvents="none"
        className={`absolute rounded-full ${mini ? "-right-9 -bottom-21.75 size-30 border-15 opacity-[0.08]" : "-bottom-24 -right-20 size-60 border-24 opacity-10"}`}
        style={{ borderColor: tint }}
      />
      {children}
    </ArthanaCard>
  );
}

function PocketCardBalance({
  icon,
  tint,
  amount,
  hasCustomIcon,
}: Pick<ReturnType<typeof usePocketCardAppearance>, "icon" | "tint" | "amount"> & {
  hasCustomIcon: boolean;
}) {
  const { t } = useTranslation();
  return (
    <>
      {!hasCustomIcon && (
        <View
          aria-hidden
          pointerEvents="none"
          className="absolute -bottom-4 right-3 -rotate-12 opacity-15"
        >
          <ArthanaIcon name={icon} color={tint} size={92} />
        </View>
      )}
      <Text className="text-xs font-medium text-foreground/75">
        {t("dashboard.create_pocket.balance")}
      </Text>
      <Text
        numberOfLines={1}
        adjustsFontSizeToFit
        className={`${arthanaTypography.metricValue} tabular-nums`}
      >
        {amount}
      </Text>
    </>
  );
}

export function PocketDetailCard({
  pocket,
  categoryIds,
  children,
}: {
  pocket: PocketEntity;
  categoryIds: readonly string[];
  children: ReactNode;
}) {
  const { t } = useTranslation();
  const budgetMethod = useBudgetPeriodMethod();
  const categories = getBudgetCategoryIds(budgetMethod).filter((id) => categoryIds.includes(id));
  const [surface, foreground] = useThemeColor(["surface", "foreground"]);
  const { icon, color, tint, name, amount, type } = usePocketCardAppearance(pocket);

  return (
    <View>
      <PocketCardSurface variant="detail" tint={tint}>
        <ArthanaCard.Body className="gap-3 p-4 tablet:p-5">
          <View className="flex-row items-center gap-2.5">
            <PocketIconBox
              name={icon}
              color={color}
              imageBase64={pocket.iconImageBase64}
              size={20}
              boxSize={38}
              className="rounded-xl"
            />
            <Text className={`min-w-0 flex-1 ${arthanaTypography.cardTitle}`} numberOfLines={2}>
              {name}
            </Text>
            {type && (
              <Text
                className="max-w-[40%] shrink text-xs font-semibold text-foreground"
                numberOfLines={2}
              >
                {type}
              </Text>
            )}
          </View>
          <View className="min-h-20 justify-end gap-0.5 pt-4 pr-22">
            <PocketCardBalance
              icon={icon}
              tint={tint}
              amount={amount}
              hasCustomIcon={Boolean(pocket.iconImageBase64)}
            />
          </View>
          {categories.length > 0 && (
            <View className="flex-row flex-wrap gap-2">
              {categories.map((id) => (
                <ArthanaChip
                  key={id}
                  size="sm"
                  variant="soft"
                  className="max-w-full gap-1.5"
                  style={{ backgroundColor: surface }}
                  background={
                    <View
                      aria-hidden
                      pointerEvents="none"
                      style={[StyleSheet.absoluteFill, { backgroundColor: tint, opacity: 0.15 }]}
                    />
                  }
                >
                  <ArthanaIcon name={BUDGET_CATEGORY_CATALOG[id].iconName} size={14} color={tint} />
                  <ArthanaChip.Label className="shrink font-medium" style={{ color: foreground }}>
                    {t(getBudgetBucketLabelKey(budgetMethod, id))}
                  </ArthanaChip.Label>
                </ArthanaChip>
              ))}
            </View>
          )}
        </ArthanaCard.Body>
      </PocketCardSurface>
      <ArthanaCard background={null} className="-mt-6 rounded-t-none border-t-0 p-0 shadow-sm">
        <ArthanaCard.Body className="gap-3 p-4 pt-10 tablet:p-5 tablet:pt-11">
          {children}
        </ArthanaCard.Body>
      </ArthanaCard>
    </View>
  );
}

export function PocketMiniCard({
  pocket,
  onPressPocket,
}: {
  pocket: PocketEntity;
  onPressPocket: (pocket: PocketEntity) => void;
}) {
  const { t } = useTranslation();
  const muted = useThemeColor("muted");
  const { icon, color, tint, name, amount, type } = usePocketCardAppearance(pocket);
  return (
    <PocketCardSurface variant="mini" tint={tint}>
      <ArthanaListRow
        onPress={() => onPressPocket(pocket)}
        accessibilityLabel={[name, type, amount].filter(Boolean).join(", ")}
        accessibilityHint={t("dashboard.pocket_detail.title")}
        className="min-h-18.5 gap-2.5 px-3.5 py-3"
      >
        <PocketIconBox
          name={icon}
          color={color}
          imageBase64={pocket.iconImageBase64}
          size={21}
          boxSize={40}
          className="rounded-xl"
        />
        <View className="min-w-0 flex-1 flex-row flex-wrap items-center gap-x-2 gap-y-1">
          <View className="min-w-0 grow basis-20 gap-0.5">
            <Text className={arthanaTypography.rowTitle + " text-foreground"} numberOfLines={2}>
              {name}
            </Text>
            {type && (
              <Text className="text-[13px] text-foreground/70" numberOfLines={1}>
                {type}
              </Text>
            )}
          </View>
          <Text className={arthanaTypography.amount} numberOfLines={1} adjustsFontSizeToFit>
            {amount}
          </Text>
        </View>
        <ArthanaIcon name="chevronRight" color={muted} size={15} />
      </ArthanaListRow>
    </PocketCardSurface>
  );
}

export function PocketWalletSlide({
  pocket,
  headerHeight,
  positionLabel,
  onPressPocket,
}: {
  pocket: PocketEntity;
  headerHeight: number;
  positionLabel?: string;
  onPressPocket: (pocket: PocketEntity) => void;
}) {
  const { t } = useTranslation();
  const { icon, color, tint, name, amount } = usePocketCardAppearance(pocket);
  return (
    <ArthanaPressableSurface
      onPress={() => onPressPocket(pocket)}
      accessibilityLabel={[positionLabel, name, amount].filter(Boolean).join(", ")}
      accessibilityHint={t("dashboard.pocket_detail.title")}
      accessibilityLiveRegion="polite"
      className="active:opacity-90"
    >
      <PocketCardSurface height={headerHeight + WALLET_OVERLAP * 2} tint={tint}>
        <View
          className={`flex-row items-center gap-2.5 pl-3.5 ${positionLabel ? "pr-14" : "pr-4"}`}
          style={{ height: headerHeight }}
        >
          <PocketIconBox
            name={icon}
            color={color}
            imageBase64={pocket.iconImageBase64}
            size={20}
            boxSize={38}
            className="rounded-xl"
          />
          <View className="min-w-0 flex-1 gap-0.5">
            <Text className={arthanaTypography.rowTitle + " text-foreground"} numberOfLines={1}>
              {name}
            </Text>
            <Text
              className="text-sm font-semibold tabular-nums text-foreground/75"
              numberOfLines={1}
              adjustsFontSizeToFit
            >
              {amount}
            </Text>
          </View>
        </View>
      </PocketCardSurface>
    </ArthanaPressableSurface>
  );
}

interface PocketWalletCardProps {
  pocket: PocketEntity;
  revealIndex: number;
  hasNextCard: boolean;
  progress: SharedValue<number>;
  expanded: boolean;
  rise: boolean;
  headerHeight: number;
  cardHeight: number;
  onPressPocket: (pocket: PocketEntity) => void;
}

export function PocketWalletCard({
  pocket,
  revealIndex,
  hasNextCard,
  progress,
  expanded,
  rise,
  headerHeight,
  cardHeight,
  onPressPocket,
}: PocketWalletCardProps) {
  const foreground = useThemeColor("foreground");
  const shadow = usePocketCardShadow();
  const { icon, color, tint, name, amount, type } = usePocketCardAppearance(pocket);
  // Extend the last card behind the curved cover without moving its balance.
  const expandedOverlap = hasNextCard ? EXPANDED_CARD_OVERLAP : EXPANDED_COVER_OVERLAP;
  const surfaceHeight = cardHeight - EXPANDED_CARD_OVERLAP + expandedOverlap;
  const reveal = usePocketCardReveal(progress, revealIndex);
  const slotStyle = useAnimatedStyle(() => {
    const open = reveal.get();
    if (rise) {
      // Keep the scroll layout stable throughout the entrance.
      return {
        height: surfaceHeight,
        marginBottom: -expandedOverlap,
        marginHorizontal: 0,
        opacity: open,
        transform: [{ translateY: CARD_RISE_DISTANCE * (1 - open) }],
      };
    }
    return {
      height: WALLET_OVERLAP * (1 - open) + surfaceHeight * open,
      marginBottom: -WALLET_OVERLAP * (1 - open) - expandedOverlap * open,
      marginHorizontal: 6 * (1 - open),
      opacity: open,
      transform: [{ translateY: 0 }],
    };
  });
  const metaStyle = useAnimatedStyle(() => ({
    opacity: rise ? 1 : expanded ? reveal.get() : 1 - reveal.get(),
  }));
  const detailsStyle = useAnimatedStyle(() => ({ opacity: rise ? 1 : reveal.get() }));

  return (
    <Animated.View
      style={[revealIndex > 0 && shadow, slotStyle]}
      className="overflow-hidden rounded-t-3xl"
    >
      <ArthanaPressableSurface
        pressable
        disabled={!expanded}
        accessibilityLabel={[name, type, amount].filter(Boolean).join(", ")}
        className="active:opacity-80"
        onPress={() => onPressPocket(pocket)}
      >
        <PocketCardSurface tint={tint} height={surfaceHeight}>
          <View className="flex-row items-center gap-2.5 px-4" style={{ height: headerHeight }}>
            <PocketIconBox
              name={icon}
              color={color}
              imageBase64={pocket.iconImageBase64}
              size={19}
              boxSize={34}
              className="rounded-xl"
            />
            <Text
              className={`flex-1 ${arthanaTypography.cardTitle}`}
              numberOfLines={expanded ? 2 : 1}
            >
              {name}
            </Text>
            <Animated.View className="max-w-[47%] flex-row items-center gap-1" style={metaStyle}>
              {expanded ? (
                <>
                  {type && (
                    <Text
                      className="shrink text-xs font-semibold text-foreground"
                      numberOfLines={1}
                    >
                      {type}
                    </Text>
                  )}
                  <ArthanaIcon name="chevronRight" size={16} color={foreground} />
                </>
              ) : (
                <Text
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  className={`shrink ${arthanaTypography.amount}`}
                >
                  {amount}
                </Text>
              )}
            </Animated.View>
          </View>
          <Animated.View
            className="flex-1 justify-end gap-0.5 px-5 pb-4"
            style={[detailsStyle, { marginBottom: expandedOverlap }]}
          >
            <PocketCardBalance
              icon={icon}
              tint={tint}
              amount={amount}
              hasCustomIcon={Boolean(pocket.iconImageBase64)}
            />
          </Animated.View>
        </PocketCardSurface>
      </ArthanaPressableSurface>
    </Animated.View>
  );
}
