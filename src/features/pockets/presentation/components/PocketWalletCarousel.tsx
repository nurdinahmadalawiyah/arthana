import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  FlatList,
  Text,
  useWindowDimensions,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  type SharedValue,
} from "react-native-reanimated";
import { ArthanaIconButton } from "@/shared/components/ui";
import type { PocketEntity } from "../../domain/entities/pocket-entity";
import {
  PocketWalletSlide,
  usePocketCardReveal,
  usePocketCardShadow,
  WALLET_OVERLAP,
} from "./PocketWalletCard";

interface PocketWalletCarouselProps {
  pockets: readonly PocketEntity[];
  progress: SharedValue<number>;
  active: boolean;
  onPressPocket: (pocket: PocketEntity) => void;
}

function PageIndicator({ index, total }: { index: number; total: number }) {
  if (total > 7) {
    return (
      <Text
        maxFontSizeMultiplier={1.3}
        className="text-[11px] font-bold tabular-nums text-foreground/75"
      >
        {index + 1} / {total}
      </Text>
    );
  }
  return (
    <View className="flex-row items-center gap-1.5">
      {Array.from({ length: total }, (_, page) => (
        <View
          key={page}
          className={`h-1.5 rounded-full ${index === page ? "w-3.5 bg-foreground/80" : "w-1.5 bg-foreground/25"}`}
        />
      ))}
    </View>
  );
}

export function PocketWalletCarousel({
  pockets,
  progress,
  active,
  onPressPocket,
}: PocketWalletCarouselProps) {
  const { t } = useTranslation();
  const { fontScale } = useWindowDimensions();
  const pager = useRef<FlatList<PocketEntity>>(null);
  const swiping = useRef(false);
  const reducedMotion = useReducedMotion();
  const shadow = usePocketCardShadow();
  const [width, setWidth] = useState(0);
  const [selectedId, setSelectedId] = useState<string>();
  const index = Math.max(
    0,
    pockets.findIndex((pocket) => pocket.id === selectedId)
  );
  const multiple = pockets.length > 1;
  const headerHeight = Math.max(64, 18 + 46 * fontScale);
  const height = headerHeight + (multiple ? 7 : 0) + WALLET_OVERLAP;
  const reveal = usePocketCardReveal(progress, 0);
  // Keep the pager mounted so closing the wallet restores the selected pocket.
  const previewStyle = useAnimatedStyle(() => {
    const folded = 1 - reveal.get();
    return {
      height: height * folded,
      marginBottom: -WALLET_OVERLAP * folded,
      opacity: folded,
    };
  });

  function finishSwipe({ nativeEvent }: NativeSyntheticEvent<NativeScrollEvent>) {
    if (!swiping.current || width <= 0) return;
    const pocket = pockets[Math.round(nativeEvent.contentOffset.x / width)];
    if (pocket) setSelectedId(pocket.id);
  }

  function nextPocket() {
    const next = (index + 1) % pockets.length;
    swiping.current = false;
    pager.current?.scrollToIndex({ index: next, animated: !reducedMotion && next !== 0 });
    setSelectedId(pockets[next].id);
  }

  return (
    <Animated.View
      className="mx-[3%] overflow-hidden rounded-t-3xl"
      style={[shadow, previewStyle]}
      pointerEvents={active ? "auto" : "none"}
      aria-hidden={!active}
    >
      <View style={{ height }} onLayout={({ nativeEvent }) => setWidth(nativeEvent.layout.width)}>
        {width > 0 && (
          <FlatList
            key={width + ":" + pockets.map((pocket) => pocket.id).join(",")}
            ref={pager}
            horizontal
            pagingEnabled
            directionalLockEnabled
            disableIntervalMomentum
            nestedScrollEnabled
            showsHorizontalScrollIndicator={false}
            scrollEnabled={multiple && active}
            data={pockets}
            extraData={index}
            keyExtractor={(item) => item.id}
            initialScrollIndex={index}
            initialNumToRender={3}
            windowSize={3}
            getItemLayout={(_, i) => ({ length: width, offset: width * i, index: i })}
            onScrollBeginDrag={() => {
              swiping.current = true;
            }}
            onScrollEndDrag={(event) => {
              const { contentOffset, velocity } = event.nativeEvent;
              // A drag can finish exactly on a page without starting momentum.
              if (!velocity?.x && Math.abs(contentOffset.x - index * width) > width / 2) {
                finishSwipe(event);
              }
            }}
            onMomentumScrollEnd={finishSwipe}
            renderItem={({ item, index: page }) => (
              <View style={{ width, height }} aria-hidden={page !== index}>
                <PocketWalletSlide
                  pocket={item}
                  headerHeight={headerHeight}
                  onPressPocket={onPressPocket}
                  positionLabel={
                    multiple
                      ? t("dashboard.pocket_list.pocket_position", {
                          current: page + 1,
                          total: pockets.length,
                        })
                      : undefined
                  }
                />
              </View>
            )}
          />
        )}
        {multiple && width > 0 && (
          <>
            <ArthanaIconButton
              icon="chevronRight"
              variant="bare"
              size="lg"
              iconSize={20}
              accessibilityLabel={t("dashboard.pocket_list.next_pocket")}
              className="absolute"
              style={{ top: (headerHeight - 44) / 2, right: 6 }}
              onPress={nextPocket}
            />
            <View
              aria-hidden
              pointerEvents="none"
              className="absolute inset-x-0 h-4 items-center justify-center"
              style={{ top: headerHeight }}
            >
              <PageIndicator index={index} total={pockets.length} />
            </View>
          </>
        )}
      </View>
    </Animated.View>
  );
}
