import { useEffect, useRef } from "react";
import { useAnimatedStyle, useSharedValue, withSpring, withTiming } from "react-native-reanimated";

export const TAB_PILL_SPRING_CONFIG = {
  damping: 22,
  stiffness: 240,
  mass: 0.8,
} as const;

export const TAB_ITEM_SPRING_CONFIG = {
  damping: 18,
  stiffness: 260,
  mass: 0.7,
} as const;

export interface TabPillMeasurement {
  offset: number;
  width: number;
  height: number;
}

export function useTabPillMotion(
  measurement: TabPillMeasurement | undefined,
  layoutKey: string,
  vertical = false
) {
  const initializedLayout = useRef<string | null>(null);
  const offset = useSharedValue(0);
  const width = useSharedValue(0);
  const height = useSharedValue(0);
  const targetOffset = measurement?.offset;
  const targetWidth = measurement?.width;
  const targetHeight = measurement?.height;

  useEffect(() => {
    if (targetOffset === undefined || targetWidth === undefined || targetHeight === undefined) {
      return;
    }

    if (initializedLayout.current !== layoutKey) {
      initializedLayout.current = layoutKey;
      offset.set(targetOffset);
      width.set(targetWidth);
      height.set(targetHeight);
      return;
    }

    offset.set(withSpring(targetOffset, TAB_PILL_SPRING_CONFIG));
    width.set(withSpring(targetWidth, TAB_PILL_SPRING_CONFIG));
    height.set(withSpring(targetHeight, TAB_PILL_SPRING_CONFIG));
  }, [targetOffset, targetWidth, targetHeight, layoutKey, offset, width, height]);

  return useAnimatedStyle(() => ({
    transform: [
      { translateX: vertical ? 0 : offset.get() },
      { translateY: vertical ? offset.get() : 0 },
    ],
    width: width.get(),
    height: height.get(),
  }));
}

export function useTabItemMotion(isFocused: boolean, emphasizeFocus = true) {
  const pressScale = useSharedValue(1);
  const focusProgress = useSharedValue(isFocused ? 1 : 0);

  useEffect(() => {
    if (emphasizeFocus) {
      focusProgress.set(withSpring(isFocused ? 1 : 0, TAB_ITEM_SPRING_CONFIG));
    }
  }, [emphasizeFocus, focusProgress, isFocused]);

  const contentStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: pressScale.get() * (emphasizeFocus ? 0.98 + focusProgress.get() * 0.02 : 1) },
    ],
    opacity: emphasizeFocus ? 0.72 + focusProgress.get() * 0.28 : 1,
  }));

  return {
    contentStyle,
    onPressIn: () => pressScale.set(withTiming(0.93, { duration: 90 })),
    onPressOut: () => pressScale.set(withSpring(1, TAB_ITEM_SPRING_CONFIG)),
  };
}
