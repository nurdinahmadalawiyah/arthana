import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, useWindowDimensions, View } from "react-native";
import Animated, {
  Easing,
  ReduceMotion,
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";
import { scheduleOnRN } from "react-native-worklets";
import { useThemeColor } from "heroui-native/hooks";
import { useResolveClassNames } from "uniwind";
import { useDashboardPattern } from "@/core/theme/dashboard-pattern";
import { formatRupiahDisplay } from "@/core/utils/currency";
import { getTotalPocketBalance } from "@/features/budget/domain/financial-report";
import {
  ArthanaButton,
  ArthanaIcon,
  ArthanaIconButton,
  ArthanaPressableSurface,
  ArthanaSurface,
} from "@/shared/components/ui";
import { DashboardHeroPattern } from "@/shared/components/ui/DashboardHeroPattern";
import type { PocketEntity } from "../../domain/entities/pocket-entity";
import { PocketWalletCard, usePocketCardReveal } from "./PocketWalletCard";
import { PocketWalletCarousel } from "./PocketWalletCarousel";

const PREVIEW_COUNT = 3;
const DASHBOARD_OPEN_LIMIT = 4;
const POCKET_LIST_OPEN_LIMIT = 5;
const OPEN_ANIMATION = { duration: 440, easing: Easing.linear, reduceMotion: ReduceMotion.System };
// Keep the dip within the folded card's 24 dp overlap.
const WALLET_DIP = 20;
const MORE_BUTTON_TARGET_HEIGHT = 48;
const MORE_BUTTON_HIT_SLOP = { top: 4, bottom: 4 };

function walletOutline(width: number, height: number, inset: number) {
  const corner = 24;
  const radius = corner - inset;
  const arc = `A${radius} ${radius} 0 0 1`;
  const dip = inset + WALLET_DIP;
  return `M${corner} ${inset} H${width * 0.14}
    C${width * 0.26} ${inset} ${width * 0.3} ${dip} ${width / 2} ${dip}
    S${width * 0.74} ${inset} ${width * 0.86} ${inset}
    H${width - corner} ${arc} ${width - inset} ${corner}
    V${height - corner} ${arc} ${width - corner} ${height - inset}
    H${corner} ${arc} ${inset} ${height - corner}
    V${corner} ${arc} ${corner} ${inset} Z`;
}

function WalletCoverBackground({
  onPress,
  accessibilityLabel,
}: {
  onPress?: () => void;
  accessibilityLabel?: string;
}) {
  const pattern = useDashboardPattern();
  const colors = useResolveClassNames("bg-on-primary-pill text-accent-foreground");
  const [{ width, height }, setSize] = useState({ width: 360, height: 128 });

  return (
    <ArthanaPressableSurface
      onPress={onPress}
      accessibilityLabel={accessibilityLabel}
      aria-hidden={!onPress}
      pointerEvents={onPress ? "box-only" : "none"}
      className="absolute inset-0 active:opacity-90"
      onLayout={({ nativeEvent: { layout } }) => {
        if (layout.width && layout.height) setSize({ width: layout.width, height: layout.height });
      }}
    >
      <Svg width="100%" height="100%" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none">
        <Path d={walletOutline(width, height, 0)} fill={colors.backgroundColor} />
        <Path
          d={walletOutline(width, height, 6)}
          fill="none"
          stroke={colors.color}
          strokeOpacity={0.4}
          strokeWidth={1.2}
          strokeLinecap="round"
          strokeDasharray="4 5"
        />
      </Svg>
      <DashboardHeroPattern pattern={pattern} topInset={WALLET_DIP} />
    </ArthanaPressableSurface>
  );
}

type PocketWalletProps = {
  pockets: readonly PocketEntity[];
  onPressPocket: (pocket: PocketEntity) => void;
  onAddPocket?: () => void;
  minHeight?: number;
} & (
  | { preview?: "stack"; initiallyShowAll?: boolean; onPressWallet?: never; onViewMore?: never }
  | {
      preview: "carousel";
      initiallyShowAll?: never;
      onPressWallet: () => void;
      onViewMore: () => void;
    }
);

export function PocketWallet({
  pockets,
  onPressPocket,
  onAddPocket,
  minHeight,
  preview = "stack",
  initiallyShowAll = false,
  onPressWallet,
  onViewMore,
}: PocketWalletProps) {
  const { t } = useTranslation();
  const { fontScale } = useWindowDimensions();
  const foreground = useThemeColor("foreground");
  const [phase, setPhase] = useState<"closed" | "open" | "closing">(
    initiallyShowAll ? "open" : "closed"
  );
  const [showAll, setShowAll] = useState(initiallyShowAll);
  const expanded = phase === "open";
  const carousel = preview === "carousel";
  const previewCount = carousel ? 0 : Math.min(pockets.length, PREVIEW_COUNT);
  const limit = carousel ? DASHBOARD_OPEN_LIMIT : POCKET_LIST_OPEN_LIMIT;
  const exceedsLimit = pockets.length > limit;
  const openCount = showAll ? pockets.length : limit;
  const visiblePockets = pockets.slice(0, phase === "closed" ? previewCount : openCount);
  const progress = useSharedValue(initiallyShowAll ? 1 : 0);
  const moreProgress = useSharedValue(initiallyShowAll ? 1 : 0);
  const lastCardReveal = usePocketCardReveal(progress, limit - 1);
  const extraCardProgress = useDerivedValue(() => Math.min(progress.get(), moreProgress.get()));
  // Center the button on the dip without adding a row between the cards and the cover.
  const moreButtonStyle = useAnimatedStyle(() => ({
    opacity: lastCardReveal.get(),
    height: MORE_BUTTON_TARGET_HEIGHT,
    marginTop: WALLET_DIP - MORE_BUTTON_TARGET_HEIGHT / 2,
    marginBottom: -WALLET_DIP - MORE_BUTTON_TARGET_HEIGHT / 2,
  }));
  const coverRowStyle = useAnimatedStyle(() => {
    const space = exceedsLimit ? lastCardReveal.get() * (1 - moreProgress.get()) : 0;
    // Reserve only the visible half of the button above the row, excluding its touch padding.
    return { marginTop: (MORE_BUTTON_TARGET_HEIGHT / 2 - MORE_BUTTON_HIT_SLOP.bottom) * space };
  });
  const arrowStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${progress.get() * 180}deg` }],
  }));
  const finishClosing = () => {
    setPhase((current) => (current === "closing" ? "closed" : current));
  };
  const viewMore = () => {
    if (onViewMore) {
      onViewMore();
      return;
    }
    setShowAll(true);
    moreProgress.set(withTiming(1, OPEN_ANIMATION));
  };
  const toggle = () => {
    if (phase === "closed") {
      setShowAll(false);
      moreProgress.set(0);
    }
    setPhase(expanded ? "closing" : "open");
    progress.set(
      withTiming(
        expanded ? 0 : 1,
        expanded ? { ...OPEN_ANIMATION, duration: 330 } : OPEN_ANIMATION,
        (finished) => {
          if (finished && expanded) scheduleOnRN(finishClosing);
        }
      )
    );
  };
  const headerHeight = Math.max(58, 16 + 42 * fontScale);
  const cardHeight = headerHeight + Math.max(94, 36 + 56 * fontScale);
  const hasPockets = pockets.length > 0;
  if (!hasPockets && !onAddPocket && !onPressWallet) return null;
  const total = getTotalPocketBalance(pockets);
  const balanceLabel = t("dashboard.pocket_list.wallet_balance", { count: pockets.length });
  const balance =
    total === null
      ? t("dashboard.pocket_detail.balance_unavailable")
      : formatRupiahDisplay(total, t("dashboard.currency_prefix"));
  const action = t(
    expanded ? "dashboard.pocket_list.close_wallet" : "dashboard.pocket_list.open_wallet"
  );
  const moreLabel = t("dashboard.pocket_list.view_more");

  return (
    <View style={{ minHeight }}>
      {carousel && hasPockets && (
        <PocketWalletCarousel
          pockets={pockets}
          progress={progress}
          active={phase === "closed"}
          onPressPocket={onPressPocket}
        />
      )}
      {visiblePockets.length > 0 && (
        <ArthanaPressableSurface
          accessible={false}
          aria-hidden={!expanded}
          disabled={expanded}
          pointerEvents={expanded ? "box-none" : "box-only"}
          onPress={toggle}
        >
          {visiblePockets.map((pocket, index) => (
            <PocketWalletCard
              key={pocket.id}
              pocket={pocket}
              revealIndex={index < limit ? index : index - limit}
              hasNextCard={index < visiblePockets.length - 1}
              previewDepth={Math.max(0, previewCount - index)}
              progress={index < limit ? progress : extraCardProgress}
              expanded={expanded}
              headerHeight={headerHeight}
              cardHeight={cardHeight}
              onPressPocket={onPressPocket}
            />
          ))}
        </ArthanaPressableSurface>
      )}
      {exceedsLimit && !showAll && phase !== "closed" && (
        <Animated.View
          className="z-10 justify-center self-center"
          style={moreButtonStyle}
          pointerEvents={expanded ? "auto" : "none"}
          aria-hidden={!expanded}
        >
          <ArthanaButton
            size="sm"
            variant="tertiary"
            className="w-auto bg-surface shadow-sm"
            hitSlop={MORE_BUTTON_HIT_SLOP}
            accessibilityLabel={moreLabel}
            onPress={viewMore}
          >
            <ArthanaButton.Label
              className="shrink font-semibold text-foreground"
              numberOfLines={1}
              adjustsFontSizeToFit
            >
              {moreLabel}
            </ArthanaButton.Label>
            <ArthanaIcon
              name={carousel ? "chevronRight" : "chevronDown"}
              size={14}
              color={foreground}
            />
          </ArthanaButton>
        </Animated.View>
      )}
      <ArthanaSurface
        variant="transparent"
        style={minHeight ? { flexGrow: 1 } : undefined}
        className="overflow-hidden border-0 bg-transparent p-0 shadow-none"
      >
        <WalletCoverBackground
          onPress={onPressWallet}
          accessibilityLabel={
            carousel
              ? [
                  t("dashboard.pocket_list.see_all"),
                  hasPockets && balanceLabel,
                  hasPockets && balance,
                ]
                  .filter(Boolean)
                  .join(", ")
              : undefined
          }
        />
        <Animated.View
          className={`grow flex-row items-center gap-2 pt-4 ${carousel ? "min-h-[108px]" : "min-h-32"}`}
          pointerEvents="box-none"
          style={coverRowStyle}
        >
          {hasPockets ? (
            <ArthanaPressableSurface
              className={`min-w-0 flex-1 self-stretch justify-center gap-1.5 pl-5 active:opacity-90 ${carousel ? "py-3" : "py-5"}`}
              accessible={false}
              aria-hidden
              pointerEvents={carousel ? "none" : "auto"}
              onPress={carousel ? undefined : toggle}
            >
              <Text className="text-xs font-semibold text-accent-foreground">{balanceLabel}</Text>
              <Text
                numberOfLines={1}
                adjustsFontSizeToFit
                className="text-[23px] font-extrabold tracking-tight tabular-nums text-accent-foreground"
              >
                {balance}
              </Text>
            </ArthanaPressableSurface>
          ) : (
            <View className="flex-1 py-5 pl-5" pointerEvents="none" aria-hidden={carousel}>
              <Text className="text-base font-semibold text-accent-foreground">
                {t(carousel ? "dashboard.pocket_list.all_title" : "dashboard.pocket_list.empty")}
              </Text>
            </View>
          )}
          {onAddPocket && (
            <ArthanaIconButton
              icon="add"
              variant="on-accent"
              size="lg"
              iconSize={26}
              className={`border-accent-foreground/40 ${hasPockets ? "" : "mr-4"}`}
              accessibilityLabel={t("dashboard.create_pocket.action")}
              onPress={onAddPocket}
            />
          )}
          {hasPockets && (
            <ArthanaPressableSurface
              className="min-h-11 flex-row items-center gap-1.5 rounded-l-full bg-surface px-4 active:opacity-80"
              accessibilityState={{ expanded }}
              accessibilityLabel={carousel ? action : `${action}, ${balanceLabel}, ${balance}`}
              onPress={toggle}
            >
              <Text className="text-sm font-bold text-foreground">{action}</Text>
              <Animated.View style={arrowStyle}>
                <ArthanaIcon name="chevronDown" color={foreground} size={17} />
              </Animated.View>
            </ArthanaPressableSurface>
          )}
        </Animated.View>
      </ArthanaSurface>
    </View>
  );
}
