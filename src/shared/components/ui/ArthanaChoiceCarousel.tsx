import { useEffect, useRef, useState, type ComponentRef, type ReactNode } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useThemeColor } from "heroui-native/hooks";
import { Label } from "heroui-native/label";
import { ArthanaIcon } from "../icons/ArthanaIcon";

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
  const foreground = useThemeColor("foreground");
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const offset = useRef(0);
  const [width, setWidth] = useState(0);
  const visibleCards = width >= 480 ? 3.25 : 2.25;
  const cardWidth = width
    ? Math.min(168, Math.max(112, (width - CARD_GAP * 2) / visibleCards))
    : 136;
  const selectedIndex = options.findIndex((option) => option.value === value);

  useEffect(() => {
    if (!width || selectedIndex < 0) return;

    const start = selectedIndex * (cardWidth + CARD_GAP);
    if (start < offset.current || start + cardWidth > offset.current + width) {
      const position = Math.max(0, start - (width - cardWidth) / 2);
      scroll.current?.scrollTo({ x: position, animated: false });
    }
  }, [cardWidth, selectedIndex, width]);

  return (
    <View className="gap-2">
      <Label isRequired={isRequired}>{label}</Label>
      <ScrollView
        ref={scroll}
        horizontal
        nestedScrollEnabled
        directionalLockEnabled
        keyboardShouldPersistTaps="handled"
        showsHorizontalScrollIndicator={false}
        onLayout={({ nativeEvent }) => setWidth(nativeEvent.layout.width)}
        onScroll={({ nativeEvent }) => {
          offset.current = nativeEvent.contentOffset.x;
        }}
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
              <Pressable
                key={option.value}
                accessibilityRole="radio"
                accessibilityLabel={option.label}
                accessibilityValue={option.detail ? { text: option.detail } : undefined}
                accessibilityState={{ checked: selected }}
                onPress={() => onValueChange(option.value)}
                style={{ width: cardWidth }}
                className={`min-h-24 justify-between gap-2 rounded-2xl border bg-surface px-3 py-2.5 active:opacity-80 ${selected ? "border-accent" : "border-border"}`}
              >
                <View className="flex-row items-start justify-between gap-2">
                  {option.icon ?? <View />}
                  {selected && <ArthanaIcon name="checkCircle" size={18} color={foreground} />}
                </View>
                <View className="gap-0.5">
                  <Text numberOfLines={2} className="text-sm font-semibold text-foreground">
                    {option.label}
                  </Text>
                  {!!option.detail && (
                    <Text
                      numberOfLines={1}
                      adjustsFontSizeToFit
                      minimumFontScale={0.7}
                      className="text-xs tabular-nums text-muted"
                    >
                      {option.detail}
                    </Text>
                  )}
                </View>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}
