import React, { useEffect, useRef, useState, type ComponentProps } from "react";
import { Platform, Pressable, Text, View, type LayoutChangeEvent } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { useRouter, type Tabs } from "expo-router";
import { useThemeColor } from "heroui-native/hooks";
import { useTranslation } from "react-i18next";
import { ArthanaIcon } from "@/shared/components/icons";

type TabBarRenderFn = NonNullable<ComponentProps<typeof Tabs>["tabBar"]>;
export type FloatingTabBarProps = Parameters<TabBarRenderFn>[0] & {
  onPressAddTransaction?: () => void;
};

export const FLOATING_TAB_BAR_OFFSET = 96;

interface TabLayoutRect {
  x: number;
  width: number;
}

const PILL_SPRING_CONFIG = {
  damping: 20,
  stiffness: 220,
  mass: 0.8,
} as const;

const ITEM_SPRING_CONFIG = {
  damping: 18,
  stiffness: 260,
  mass: 0.7,
} as const;

interface FloatingTabItemProps {
  label: string;
  isFocused: boolean;
  icon: React.ReactNode;
  accessibilityLabel?: string;
  testID?: string;
  onPress: () => void;
  onLongPress: () => void;
  onLayout: (event: LayoutChangeEvent) => void;
}

function FloatingTabItem({
  label,
  isFocused,
  icon,
  accessibilityLabel,
  testID,
  onPress,
  onLongPress,
  onLayout,
}: FloatingTabItemProps) {
  const pressScale = useSharedValue(1);
  const focusProgress = useSharedValue(isFocused ? 1 : 0);

  useEffect(() => {
    focusProgress.value = withSpring(isFocused ? 1 : 0, ITEM_SPRING_CONFIG);
  }, [focusProgress, isFocused]);

  const animatedContentStyle = useAnimatedStyle(() => {
    const scale = pressScale.value * (0.96 + focusProgress.value * 0.06);
    const translateY = -1.5 * focusProgress.value;
    const opacity = 0.72 + focusProgress.value * 0.28;

    return {
      transform: [{ scale }, { translateY }],
      opacity,
    };
  });

  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityState={isFocused ? { selected: true } : {}}
      accessibilityLabel={accessibilityLabel ?? label}
      testID={testID}
      onPress={onPress}
      onLongPress={onLongPress}
      onLayout={onLayout}
      onPressIn={() => {
        pressScale.value = withTiming(0.93, { duration: 90 });
      }}
      onPressOut={() => {
        pressScale.value = withSpring(1, ITEM_SPRING_CONFIG);
      }}
      className="min-h-[50px] flex-1 items-center justify-center rounded-[22px] px-1 py-2"
    >
      <Animated.View style={animatedContentStyle} className="items-center justify-center gap-1">
        {icon}
        <Text
          numberOfLines={1}
          className={`text-[10px] leading-3 ${
            isFocused ? "font-bold text-accent" : "font-medium text-muted"
          }`}
        >
          {label}
        </Text>
      </Animated.View>
    </Pressable>
  );
}

interface FloatingCtaButtonProps {
  accessibilityLabel: string;
  iconColor: string;
  onPress: () => void;
}

function FloatingCtaButton({
  accessibilityLabel,
  iconColor,
  onPress,
}: FloatingCtaButtonProps) {
  const [isPressed, setIsPressed] = useState(false);
  const pressScale = useSharedValue(1);

  useEffect(() => {
    pressScale.value = isPressed
      ? withTiming(0.94, { duration: 90 })
      : withSpring(1, ITEM_SPRING_CONFIG);
  }, [isPressed, pressScale]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pressScale.value }],
  }));

  return (
    <Animated.View style={animatedStyle} className="mx-1.5">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        onPress={onPress}
        onPressIn={() => setIsPressed(true)}
        onPressOut={() => setIsPressed(false)}
        className="h-[46px] w-[46px] items-center justify-center rounded-full bg-accent"
      >
        <ArthanaIcon name="add" size={24} color={iconColor} />
      </Pressable>
    </Animated.View>
  );
}

export function FloatingTabBar({
  state,
  descriptors,
  emitter,
  navigateToTab,
  insets,
  onPressAddTransaction,
}: FloatingTabBarProps) {
  const router = useRouter();
  const { t } = useTranslation();
  const [accentColor, accentForeground, mutedColor] = useThemeColor([
    "accent",
    "accent-foreground",
    "muted",
  ]);
  const [tabLayouts, setTabLayouts] = useState<Record<number, TabLayoutRect>>({});
  const hasInitializedPill = useRef(false);
  const indicatorX = useSharedValue(0);
  const indicatorWidth = useSharedValue(0);

  const bottomPadding = Math.max(insets.bottom, 14);
  const activeLayout = tabLayouts[state.index];
  const splitIndex = Math.ceil(state.routes.length / 2);

  useEffect(() => {
    if (!activeLayout || activeLayout.width <= 0) {
      return;
    }

    if (!hasInitializedPill.current) {
      hasInitializedPill.current = true;
      indicatorX.value = activeLayout.x;
      indicatorWidth.value = activeLayout.width;
      return;
    }

    indicatorX.value = withSpring(activeLayout.x, PILL_SPRING_CONFIG);
    indicatorWidth.value = withSpring(activeLayout.width, PILL_SPRING_CONFIG);
  }, [activeLayout, indicatorWidth, indicatorX]);

  const indicatorStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: indicatorX.value }],
    width: indicatorWidth.value,
  }));

  const handleTabLayout = (index: number, event: LayoutChangeEvent) => {
    const { x, width } = event.nativeEvent.layout;
    if (width <= 0) {
      return;
    }
    setTabLayouts((prev) => {
      const existing = prev[index];
      if (existing && existing.x === x && existing.width === width) {
        return prev;
      }
      return { ...prev, [index]: { x, width } };
    });
  };

  const handleCtaPress = () => {
    if (onPressAddTransaction) {
      onPressAddTransaction();
      return;
    }
    router.push("/(tabs)/transactions");
  };

  const renderTab = (route: (typeof state.routes)[number], index: number) => {
    const { options } = descriptors[route.key];
    const isFocused = state.index === index;

    const label =
      typeof options.tabBarLabel === "string"
        ? options.tabBarLabel
        : typeof options.title === "string"
          ? options.title
          : route.name;

    const handlePress = () => {
      const event = emitter.emit({
        type: "tabPress",
        target: route.key,
        canPreventDefault: true,
      });

      if (!isFocused && !event.defaultPrevented) {
        navigateToTab(route.key);
      }
    };

    const handleLongPress = () => {
      emitter.emit({
        type: "tabLongPress",
        target: route.key,
      });
    };

    const iconColor = isFocused ? accentColor : mutedColor;

    return (
      <FloatingTabItem
        key={route.key}
        label={label}
        isFocused={isFocused}
        accessibilityLabel={options.tabBarAccessibilityLabel}
        testID={options.tabBarButtonTestID}
        onPress={handlePress}
        onLongPress={handleLongPress}
        onLayout={(event) => handleTabLayout(index, event)}
        icon={options.tabBarIcon?.({
          focused: isFocused,
          color: iconColor,
          size: 20,
        })}
      />
    );
  };

  return (
    <View
      pointerEvents="box-none"
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 0,
        paddingBottom: bottomPadding,
      }}
      className="px-4"
    >
      <View
        style={
          Platform.OS === "android"
            ? { elevation: 12 }
            : {
                shadowColor: "#000000",
                shadowOffset: { width: 0, height: 8 },
                shadowOpacity: 0.14,
                shadowRadius: 18,
              }
        }
        className="mx-auto w-full max-w-md rounded-[28px] border border-border bg-surface p-1.5"
      >
        <View className="relative w-full flex-row items-center">
          {activeLayout ? (
            <Animated.View
              pointerEvents="none"
              style={indicatorStyle}
              className="absolute bottom-0 left-0 top-0 rounded-[22px] bg-accent-soft"
            />
          ) : null}

          {state.routes.slice(0, splitIndex).map((route, idx) => renderTab(route, idx))}

          <FloatingCtaButton
            accessibilityLabel={t("dashboard.actions.add_transaction_a11y")}
            iconColor={accentForeground}
            onPress={handleCtaPress}
          />

          {state.routes
            .slice(splitIndex)
            .map((route, idx) => renderTab(route, splitIndex + idx))}
        </View>
      </View>
    </View>
  );
}
