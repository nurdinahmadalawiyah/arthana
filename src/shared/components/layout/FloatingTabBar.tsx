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

export type TabBarDesignVariant = "split" | "monochrome" | "docked";

type TabBarRenderFn = NonNullable<ComponentProps<typeof Tabs>["tabBar"]>;
export type FloatingTabBarProps = Parameters<TabBarRenderFn>[0] & {
  onPressAddTransaction?: () => void;
  variant?: TabBarDesignVariant;
  showVariantPreview?: boolean;
  inline?: boolean;
};

export const FLOATING_TAB_BAR_OFFSET = 96;

interface TabLayoutRect {
  x: number;
  width: number;
}

const PILL_SPRING_CONFIG = {
  damping: 22,
  stiffness: 240,
  mass: 0.8,
} as const;

const ITEM_SPRING_CONFIG = {
  damping: 18,
  stiffness: 260,
  mass: 0.7,
} as const;

const VARIANT_PREVIEW_OPTIONS: readonly {
  id: TabBarDesignVariant;
  label: string;
}[] = [
  { id: "split", label: "1. Split" },
  { id: "monochrome", label: "2. Mono" },
  { id: "docked", label: "3. Docked" },
];

const FLOATING_SHADOW_STYLE =
  Platform.OS === "android"
    ? { elevation: 12 }
    : {
        shadowColor: "#000000",
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.14,
        shadowRadius: 18,
      };

interface FloatingTabItemProps {
  label: string;
  isFocused: boolean;
  activeLabelClassName: string;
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
  activeLabelClassName,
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
    const scale = pressScale.value * (0.98 + focusProgress.value * 0.02);
    const opacity = 0.72 + focusProgress.value * 0.28;

    return {
      transform: [{ scale }],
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
      className="min-h-12 flex-1 items-center justify-center rounded-full px-1 py-1.5"
    >
      <Animated.View style={animatedContentStyle} className="items-center justify-center gap-1">
        {icon}
        <Text
          numberOfLines={1}
          className={`text-[10px] leading-3 ${
            isFocused ? `font-bold ${activeLabelClassName}` : "font-medium text-muted"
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
  sizeClassName?: string;
  iconSize?: number;
  containerClassName?: string;
  elevated?: boolean;
  onPress: () => void;
}

function FloatingCtaButton({
  accessibilityLabel,
  iconColor,
  sizeClassName = "h-11.5 w-11.5",
  iconSize = 24,
  containerClassName = "",
  elevated = false,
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
    <Animated.View style={animatedStyle} className={containerClassName}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        onPress={onPress}
        onPressIn={() => setIsPressed(true)}
        onPressOut={() => setIsPressed(false)}
        style={elevated ? FLOATING_SHADOW_STYLE : undefined}
        className={`${sizeClassName} items-center justify-center rounded-full bg-accent`}
      >
        <ArthanaIcon name="add" size={iconSize} color={iconColor} />
      </Pressable>
    </Animated.View>
  );
}

interface VariantPreviewSwitcherProps {
  selectedVariant: TabBarDesignVariant;
  onSelectVariant: (variant: TabBarDesignVariant) => void;
}

function VariantPreviewSwitcher({
  selectedVariant,
  onSelectVariant,
}: VariantPreviewSwitcherProps) {
  return (
    <View
      style={FLOATING_SHADOW_STYLE}
      className="mb-2 flex-row items-center self-center rounded-full border border-border bg-surface/95 p-1"
    >
      {VARIANT_PREVIEW_OPTIONS.map((option) => {
        const isSelected = selectedVariant === option.id;
        return (
          <Pressable
            key={option.id}
            accessibilityRole="button"
            accessibilityState={{ selected: isSelected }}
            onPress={() => onSelectVariant(option.id)}
            className={`rounded-full px-3 py-1 ${isSelected ? "bg-foreground" : ""}`}
          >
            <Text
              className={`text-[11px] font-semibold ${
                isSelected ? "text-background" : "text-muted"
              }`}
            >
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function FloatingTabBar({
  state,
  descriptors,
  emitter,
  navigateToTab,
  insets,
  onPressAddTransaction,
  variant = "split",
  showVariantPreview = false,
  inline = false,
}: FloatingTabBarProps) {
  const router = useRouter();
  const { t } = useTranslation();
  const [accentColor, accentForeground, mutedColor] = useThemeColor([
    "accent",
    "accent-foreground",
    "muted",
  ]);

  const [previewVariantOverride, setPreviewVariantOverride] =
    useState<TabBarDesignVariant | null>(null);
  const activeVariant = showVariantPreview ? (previewVariantOverride ?? variant) : variant;

  const [tabLayoutsByVariant, setTabLayoutsByVariant] = useState<
    Partial<Record<TabBarDesignVariant, Record<number, TabLayoutRect>>>
  >({});
  const initializedVariantRef = useRef<TabBarDesignVariant | null>(null);
  const indicatorX = useSharedValue(0);
  const indicatorWidth = useSharedValue(0);

  const bottomPadding = Math.max(insets.bottom, activeVariant === "docked" ? 10 : 14);
  const tabLayouts = tabLayoutsByVariant[activeVariant] ?? {};
  const activeLayout = tabLayouts[state.index];
  const splitIndex = Math.ceil(state.routes.length / 2);

  useEffect(() => {
    if (!activeLayout || activeLayout.width <= 0) {
      return;
    }

    if (initializedVariantRef.current !== activeVariant) {
      initializedVariantRef.current = activeVariant;
      indicatorX.value = activeLayout.x;
      indicatorWidth.value = activeLayout.width;
      return;
    }

    indicatorX.value = withSpring(activeLayout.x, PILL_SPRING_CONFIG);
    indicatorWidth.value = withSpring(activeLayout.width, PILL_SPRING_CONFIG);
  }, [activeLayout, activeVariant, indicatorWidth, indicatorX]);

  const indicatorStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: indicatorX.value }],
    width: indicatorWidth.value,
  }));

  const handleTabLayout = (
    targetVariant: TabBarDesignVariant,
    index: number,
    event: LayoutChangeEvent,
  ) => {
    const { x, width } = event.nativeEvent.layout;
    if (width <= 0) {
      return;
    }
    setTabLayoutsByVariant((prev) => {
      const variantLayouts = prev[targetVariant] ?? {};
      const existing = variantLayouts[index];
      if (existing && existing.x === x && existing.width === width) {
        return prev;
      }
      return {
        ...prev,
        [targetVariant]: {
          ...variantLayouts,
          [index]: { x, width },
        },
      };
    });
  };

  const handleCtaPress = () => {
    if (onPressAddTransaction) {
      onPressAddTransaction();
      return;
    }
    router.push("/(tabs)/transactions");
  };

  const activeIconColor = activeVariant === "docked" ? accentColor : accentForeground;
  const activeLabelClassName =
    activeVariant === "docked" ? "text-accent" : "text-accent-foreground";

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

    const iconColor = isFocused ? activeIconColor : mutedColor;

    return (
      <FloatingTabItem
        key={route.key}
        label={label}
        isFocused={isFocused}
        activeLabelClassName={activeLabelClassName}
        accessibilityLabel={options.tabBarAccessibilityLabel}
        testID={options.tabBarButtonTestID}
        onPress={handlePress}
        onLongPress={handleLongPress}
        onLayout={(event) => handleTabLayout(activeVariant, index, event)}
        icon={options.tabBarIcon?.({
          focused: isFocused,
          color: iconColor,
          size: 20,
        })}
      />
    );
  };

  const renderTabsBar = () => {
    if (activeVariant === "split") {
      return (
        <View
          key="split"
          className="mx-auto w-full max-w-md flex-row items-center gap-2.5 px-4"
        >
          <View
            style={FLOATING_SHADOW_STYLE}
            className="flex-1 rounded-full border border-border bg-surface p-1.5"
          >
            <View className="relative w-full flex-row items-center">
              {activeLayout ? (
                <Animated.View
                  pointerEvents="none"
                  style={indicatorStyle}
                  className="absolute bottom-0 left-0 top-0 rounded-full bg-accent"
                />
              ) : null}

              {state.routes.map((route, idx) => renderTab(route, idx))}
            </View>
          </View>

          <FloatingCtaButton
            accessibilityLabel={t("dashboard.actions.add_transaction_a11y")}
            iconColor={accentForeground}
            sizeClassName="h-15 w-15"
            iconSize={26}
            elevated
            onPress={handleCtaPress}
          />
        </View>
      );
    }

    if (activeVariant === "docked") {
      return (
        <View
          key="docked"
          style={{ paddingBottom: bottomPadding }}
          className="w-full border-t border-border bg-surface pt-1.5"
        >
          <View className="relative mx-auto w-full max-w-md flex-row items-center px-2">
            {activeLayout ? (
              <Animated.View
                pointerEvents="none"
                style={indicatorStyle}
                className="absolute left-0 -top-1.5 items-center"
              >
                <View className="h-0.75 w-7 rounded-b-full bg-accent" />
              </Animated.View>
            ) : null}

            {state.routes.slice(0, splitIndex).map((route, idx) => renderTab(route, idx))}

            <FloatingCtaButton
              accessibilityLabel={t("dashboard.actions.add_transaction_a11y")}
              iconColor={accentForeground}
              containerClassName="mx-2"
              onPress={handleCtaPress}
            />

            {state.routes
              .slice(splitIndex)
              .map((route, idx) => renderTab(route, splitIndex + idx))}
          </View>
        </View>
      );
    }

    return (
      <View key="monochrome" className="w-full px-4">
        <View
          style={FLOATING_SHADOW_STYLE}
          className="mx-auto w-full max-w-md rounded-[28px] border border-border bg-surface p-1.5"
        >
          <View className="relative w-full flex-row items-center">
            {activeLayout ? (
              <Animated.View
                pointerEvents="none"
                style={indicatorStyle}
                className="absolute bottom-0 left-0 top-0 rounded-[22px] bg-accent"
              />
            ) : null}

            {state.routes.slice(0, splitIndex).map((route, idx) => renderTab(route, idx))}

            <FloatingCtaButton
              accessibilityLabel={t("dashboard.actions.add_transaction_a11y")}
              iconColor={accentForeground}
              containerClassName="mx-1.5"
              onPress={handleCtaPress}
            />

            {state.routes
              .slice(splitIndex)
              .map((route, idx) => renderTab(route, splitIndex + idx))}
          </View>
        </View>
      </View>
    );
  };

  return (
    <View
      pointerEvents={inline ? "none" : "box-none"}
      style={
        inline
          ? undefined
          : {
              position: "absolute",
              left: 0,
              right: 0,
              bottom: 0,
              paddingBottom: activeVariant === "docked" ? 0 : bottomPadding,
            }
      }
    >
      {showVariantPreview ? (
        <VariantPreviewSwitcher
          selectedVariant={activeVariant}
          onSelectVariant={setPreviewVariantOverride}
        />
      ) : null}

      {renderTabsBar()}
    </View>
  );
}
