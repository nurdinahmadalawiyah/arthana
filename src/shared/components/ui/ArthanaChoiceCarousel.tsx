import { ArthanaSelectablePressable } from "@/shared/components/ui/ArthanaSelectablePressable";
import { useEffect, useRef, useState, type ComponentRef, type ReactNode } from "react";
import { ScrollView, Text, View } from "react-native";
import { useThemeColor } from "heroui-native/hooks";
import { useAnimatedScrollHandler, useSharedValue } from "react-native-reanimated";
import { ArthanaFieldLayout } from "./ArthanaFieldLayout";
import { ArthanaScrollShadow } from "./ArthanaScrollShadow";

interface CarouselChoice {
  value: string;
  label: string;
  detail?: string;
  icon?: ReactNode;
}

interface ArthanaChoiceCarouselProps {
  label: string;
  options: readonly CarouselChoice[];
  value: string | null;
  onValueChange: (value: string) => void;
  isRequired?: boolean;
}

const CARD_GAP = 8;

export function ArthanaChoiceCarousel({
  label,
  options,
  value,
  onValueChange,
  isRequired,
}: ArthanaChoiceCarouselProps) {
  const overlay = useThemeColor("overlay");
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const offset = useSharedValue(0);
  // ScrollShadow enhances the native scroll view and composes its worklet handler.
  const scrollHandler = useAnimatedScrollHandler((event) => {
    offset.set(event.contentOffset.x);
  });
  const [width, setWidth] = useState(0);
  const visibleCards = width >= 480 ? 3.25 : 2.15;
  const cardWidth = width
    ? Math.min(180, Math.max(144, (width - CARD_GAP * 2) / visibleCards))
    : 152;
  const selectedIndex = options.findIndex((option) => option.value === value);

  useEffect(() => {
    if (!width || selectedIndex < 0) return;

    const start = selectedIndex * (cardWidth + CARD_GAP);
    const currentOffset = offset.get();
    if (start < currentOffset || start + cardWidth > currentOffset + width) {
      const position = Math.max(0, start - (width - cardWidth) / 2);
      scroll.current?.scrollTo({ x: position, animated: false });
    }
  }, [cardWidth, offset, selectedIndex, width]);

  return (
    <ArthanaFieldLayout label={label} isRequired={isRequired}>
      <ArthanaScrollShadow orientation="horizontal" className="grow-0" color={overlay}>
        <ScrollView
          ref={scroll}
          horizontal
          nestedScrollEnabled
          directionalLockEnabled
          keyboardShouldPersistTaps="handled"
          showsHorizontalScrollIndicator={false}
          onLayout={({ nativeEvent }) => setWidth(nativeEvent.layout.width)}
          onScroll={scrollHandler}
          scrollEventThrottle={16}
          className="grow-0"
        >
          <View
            role="radiogroup"
            accessibilityLabel={label}
            className="flex-row"
            style={{ gap: CARD_GAP }}
          >
            {options.map((option) => {
              const selected = option.value === value;
              return (
                <ArthanaSelectablePressable
                  key={option.value}
                  selectionRole="radio"
                  accessibilityLabel={option.label}
                  accessibilityValue={option.detail ? { text: option.detail } : undefined}
                  isSelected={selected}
                  onPress={() => onValueChange(option.value)}
                  style={{ width: cardWidth }}
                  className={`min-h-13 flex-row items-center gap-2 rounded-full py-2 pl-2.5 pr-3 active:opacity-80 ${selected ? "bg-accent" : "bg-default/65"}`}
                >
                  {option.icon}
                  <View className="min-w-0 flex-1">
                    <Text
                      numberOfLines={2}
                      className={`text-sm font-bold ${selected ? "text-accent-foreground" : "text-foreground"}`}
                    >
                      {option.label}
                    </Text>
                    {!!option.detail && (
                      <Text
                        numberOfLines={1}
                        adjustsFontSizeToFit
                        minimumFontScale={0.7}
                        className={`text-xs tabular-nums ${selected ? "text-accent-foreground" : "text-muted"}`}
                      >
                        {option.detail}
                      </Text>
                    )}
                  </View>
                </ArthanaSelectablePressable>
              );
            })}
          </View>
        </ScrollView>
      </ArthanaScrollShadow>
    </ArthanaFieldLayout>
  );
}
