import { ArthanaSelectablePressable } from "../ui/ArthanaSelectablePressable";
import { ArthanaIconButton } from "../ui/ArthanaIconButton";
import React, { useEffect, useRef, useState, type ComponentProps } from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
  type LayoutChangeEvent,
  type ColorValue,
} from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { useRouter, type Tabs } from "expo-router";
import { useThemeColor } from "heroui-native/hooks";
import { useTranslation } from "react-i18next";
import { useResolveClassNames } from "uniwind";
import { TAB_BAR_VARIANTS } from "./tabBarVariantStore";

export type TabBarDesignVariant = "split" | "monochrome" | "docked";

type TabBarRenderFn = NonNullable<ComponentProps<typeof Tabs>["tabBar"]>;
export type FloatingTabBarProps = Parameters<TabBarRenderFn>[0] & {
  variant?: TabBarDesignVariant;
  showVariantPreview?: boolean;
  inline?: boolean;
};

export const FLOATING_TAB_BAR_OFFSET = 96;
export const NAVIGATION_RAIL_WIDTH = 96;

type TabBarPlacement = "bottom" | "docked-rail" | "floating-rail";
type TabBarLayout = `${TabBarDesignVariant}-${TabBarPlacement}`;

interface TabMeasurement {
  offset: number;
  width: number;
  height: number;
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

const ACTIVE_TAB_COLOR_CLASS_NAME = "text-accent dark:text-accent-soft-foreground";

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
  placement: TabBarPlacement;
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
  placement,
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
      className={`items-center justify-center rounded-full px-1 py-1.5 ${
        placement === "bottom" ? "flex-1" : "w-full"
      } ${placement === "floating-rail" ? "min-h-16" : "min-h-12"}`}
    >
      <Animated.View style={animatedContentStyle} className="items-center justify-center gap-1">
        {icon}
        <Text
          numberOfLines={placement === "bottom" ? 1 : undefined}
          className={`text-center text-[10px] leading-3 ${
            isFocused ? `font-bold ${ACTIVE_TAB_COLOR_CLASS_NAME}` : "font-medium text-muted"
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
      <ArthanaIconButton
        variant="primary"
        icon="add"
        iconSize={iconSize}
        iconColor={iconColor}
        accessibilityLabel={accessibilityLabel}
        onPress={onPress}
        onPressIn={() => setIsPressed(true)}
        onPressOut={() => setIsPressed(false)}
        style={elevated ? FLOATING_SHADOW_STYLE : undefined}
        className={sizeClassName}
      />
    </Animated.View>
  );
}

interface VariantPreviewSwitcherProps {
  selectedVariant: TabBarDesignVariant;
  onSelectVariant: (variant: TabBarDesignVariant) => void;
}

function VariantPreviewSwitcher({ selectedVariant, onSelectVariant }: VariantPreviewSwitcherProps) {
  const { t } = useTranslation();

  return (
    <View
      style={FLOATING_SHADOW_STYLE}
      className="mx-4 mb-2 flex-row flex-wrap items-center justify-center self-center rounded-2xl border border-border bg-surface/95 p-1"
    >
      {TAB_BAR_VARIANTS.map((variant) => {
        const isSelected = selectedVariant === variant;
        return (
          <ArthanaSelectablePressable
            key={variant}
            selectionRole="button"
            isSelected={isSelected}
            onPress={() => onSelectVariant(variant)}
            className={`rounded-full px-3 py-1 ${isSelected ? "bg-foreground" : ""}`}
          >
            <Text
              className={`text-[11px] font-semibold ${
                isSelected ? "text-background" : "text-muted"
              }`}
            >
              {t(`settings.navigation_style.variants.${variant}.title`)}
            </Text>
          </ArthanaSelectablePressable>
        );
      })}
    </View>
  );
}

interface TabBarItem {
  key: string;
  label: string;
  icon?: (props: { focused: boolean; color: ColorValue; size: number }) => React.ReactNode;
  accessibilityLabel?: string;
  testID?: string;
  onPress: () => void;
  onLongPress?: () => void;
}
interface TabBarSurfaceProps {
  items: readonly TabBarItem[];
  index: number;
  inSidebar?: boolean;
  insets: FloatingTabBarProps["insets"];
  onCtaPress: () => void;
  variant?: TabBarDesignVariant;
  showVariantPreview?: boolean;
  inline?: boolean;
}

export function FloatingTabBar({
  state,
  descriptors,
  emitter,
  navigateToTab,
  insets,
  variant,
  showVariantPreview,
  inline,
}: FloatingTabBarProps) {
  const router = useRouter();
  const items = state.routes.map((route, index): TabBarItem => {
    const { options } = descriptors[route.key];
    return {
      key: route.key,
      label:
        typeof options.tabBarLabel === "string"
          ? options.tabBarLabel
          : typeof options.title === "string"
            ? options.title
            : route.name,
      icon: options.tabBarIcon,
      accessibilityLabel: options.tabBarAccessibilityLabel,
      testID: options.tabBarButtonTestID,
      onPress: () => {
        const event = emitter.emit({
          type: "tabPress",
          target: route.key,
          canPreventDefault: true,
        });
        if (index !== state.index && !event.defaultPrevented) navigateToTab(route.key);
      },
      onLongPress: () => {
        emitter.emit({ type: "tabLongPress", target: route.key });
      },
    };
  });
  return (
    <FloatingTabBarSurface
      items={items}
      index={state.index}
      inSidebar={
        !inline && descriptors[state.routes[state.index].key].options.tabBarPosition === "left"
      }
      insets={insets}
      onCtaPress={() => router.push("/add-transaction")}
      variant={variant}
      showVariantPreview={showVariantPreview}
      inline={inline}
    />
  );
}

export function FloatingTabBarPreview({
  items,
  variant,
}: {
  items: readonly Pick<TabBarItem, "key" | "label" | "icon">[];
  variant: TabBarDesignVariant;
}) {
  return (
    <FloatingTabBarSurface
      items={items.map((item) => ({ ...item, onPress: () => {} }))}
      index={0}
      insets={{ top: 0, bottom: 0, left: 0, right: 0 }}
      onCtaPress={() => {}}
      variant={variant}
      inline
    />
  );
}

function FloatingTabBarSurface({
  items,
  index: activeIndex,
  inSidebar = false,
  insets,
  onCtaPress,
  variant = "split",
  showVariantPreview = false,
  inline = false,
}: TabBarSurfaceProps) {
  const { t } = useTranslation();
  const [accentColor, accentForeground, mutedColor] = useThemeColor([
    "accent",
    "accent-foreground",
    "muted",
  ]);
  const activeIconColor = useResolveClassNames(ACTIVE_TAB_COLOR_CLASS_NAME).color ?? accentColor;

  const [previewVariantOverride, setPreviewVariantOverride] = useState<TabBarDesignVariant | null>(
    null
  );
  const activeVariant = showVariantPreview ? (previewVariantOverride ?? variant) : variant;
  const isDocked = activeVariant === "docked";
  const placement: TabBarPlacement = inSidebar
    ? isDocked
      ? "docked-rail"
      : "floating-rail"
    : "bottom";
  const barLayout: TabBarLayout = `${activeVariant}-${placement}`;

  const [tabMeasurements, setTabMeasurements] = useState<
    Partial<Record<TabBarLayout, Record<number, TabMeasurement>>>
  >({});
  const initializedLayout = useRef<TabBarLayout | null>(null);
  const indicatorOffset = useSharedValue(0);
  const indicatorWidth = useSharedValue(0);
  const indicatorHeight = useSharedValue(0);

  const bottomPadding = Math.max(insets.bottom, isDocked ? 10 : 14);
  const activeTab = tabMeasurements[barLayout]?.[activeIndex];
  const splitIndex = Math.ceil(items.length / 2);

  useEffect(() => {
    if (!activeTab) {
      return;
    }

    if (initializedLayout.current !== barLayout) {
      initializedLayout.current = barLayout;
      indicatorOffset.value = activeTab.offset;
      indicatorWidth.value = activeTab.width;
      indicatorHeight.value = activeTab.height;
      return;
    }

    indicatorOffset.value = withSpring(activeTab.offset, PILL_SPRING_CONFIG);
    indicatorWidth.value = withSpring(activeTab.width, PILL_SPRING_CONFIG);
    indicatorHeight.value = withSpring(activeTab.height, PILL_SPRING_CONFIG);
  }, [activeTab, barLayout, indicatorHeight, indicatorOffset, indicatorWidth]);

  const indicatorStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: inSidebar ? 0 : indicatorOffset.value },
      { translateY: inSidebar ? indicatorOffset.value : 0 },
    ],
    width: indicatorWidth.value,
    height: indicatorHeight.value,
  }));

  const handleTabLayout = (index: number, event: LayoutChangeEvent) => {
    const { x, y, width, height } = event.nativeEvent.layout;
    const offset = inSidebar ? y : x;
    if (width <= 0 || height <= 0) {
      return;
    }
    setTabMeasurements((prev) => {
      const measurements = prev[barLayout];
      const existing = measurements?.[index];
      if (existing?.offset === offset && existing.width === width && existing.height === height) {
        return prev;
      }
      return {
        ...prev,
        [barLayout]: {
          ...measurements,
          [index]: { offset, width, height },
        },
      };
    });
  };

  const handleCtaPress = onCtaPress;

  const tabGroupClassName = `relative w-full items-center ${inSidebar ? "flex-col" : "flex-row"}`;
  const pillPositionClassName = inSidebar ? "left-0 right-0 top-0" : "bottom-0 left-0 top-0";
  const floatingRailFrameClassName = "rounded-full p-[7px]";
  const railCtaSize = "h-16 w-16";

  const renderTab = (item: TabBarItem, index: number) => {
    const isFocused = activeIndex === index;
    return (
      <FloatingTabItem
        key={item.key}
        label={item.label}
        isFocused={isFocused}
        placement={placement}
        accessibilityLabel={item.accessibilityLabel}
        testID={item.testID}
        onPress={item.onPress}
        onLongPress={item.onLongPress ?? (() => {})}
        onLayout={(event) => handleTabLayout(index, event)}
        icon={item.icon?.({
          focused: isFocused,
          color: isFocused ? activeIconColor : mutedColor,
          size: 20,
        })}
      />
    );
  };

  const renderTabsBar = () => {
    if (activeVariant === "split") {
      return (
        <View
          key={barLayout}
          className={`w-full items-center ${inSidebar ? "flex-col gap-3" : "mx-auto max-w-md flex-row gap-2.5 px-4"}`}
        >
          <View
            style={FLOATING_SHADOW_STYLE}
            className={`border border-border bg-surface ${
              inSidebar ? `w-full ${floatingRailFrameClassName}` : "flex-1 rounded-full p-1.5"
            }`}
          >
            <View className={tabGroupClassName}>
              {activeTab ? (
                <Animated.View
                  pointerEvents="none"
                  style={indicatorStyle}
                  className={`absolute rounded-full bg-accent-soft ${pillPositionClassName}`}
                />
              ) : null}

              {items.map(renderTab)}
            </View>
          </View>

          <FloatingCtaButton
            accessibilityLabel={t("dashboard.actions.add_transaction_a11y")}
            iconColor={accentForeground}
            sizeClassName={inSidebar ? railCtaSize : "h-15 w-15"}
            iconSize={26}
            elevated
            onPress={handleCtaPress}
          />
        </View>
      );
    }

    if (isDocked) {
      return (
        <View
          key={barLayout}
          style={inSidebar ? undefined : { paddingBottom: bottomPadding }}
          className={`w-full ${inSidebar ? "" : "border-t border-border bg-surface pt-1.5"}`}
        >
          <View className={`${tabGroupClassName} mx-auto max-w-md px-2`}>
            {activeTab ? (
              <Animated.View
                pointerEvents="none"
                style={indicatorStyle}
                className={`absolute left-0 ${inSidebar ? "top-0 justify-center" : "-top-1.5 items-center"}`}
              >
                <View
                  className={`bg-accent/60 ${inSidebar ? "h-7 w-0.75 rounded-r-full" : "h-0.75 w-7 rounded-b-full"}`}
                />
              </Animated.View>
            ) : null}

            {items.slice(0, splitIndex).map((route, idx) => renderTab(route, idx))}

            <FloatingCtaButton
              accessibilityLabel={t("dashboard.actions.add_transaction_a11y")}
              iconColor={accentForeground}
              containerClassName={inSidebar ? "my-2" : "mx-2"}
              onPress={handleCtaPress}
            />

            {items.slice(splitIndex).map((route, idx) => renderTab(route, splitIndex + idx))}
          </View>
        </View>
      );
    }

    return (
      <View key={barLayout} className={`w-full ${inSidebar ? "" : "px-4"}`}>
        <View
          style={FLOATING_SHADOW_STYLE}
          className={`mx-auto w-full max-w-md border border-border bg-surface ${
            inSidebar ? floatingRailFrameClassName : "rounded-[28px] p-1.5"
          }`}
        >
          <View className={tabGroupClassName}>
            {activeTab ? (
              <Animated.View
                pointerEvents="none"
                style={indicatorStyle}
                className={`absolute bg-accent-soft ${inSidebar ? "rounded-full" : "rounded-[22px]"} ${pillPositionClassName}`}
              />
            ) : null}

            {items.slice(0, splitIndex).map((route, idx) => renderTab(route, idx))}

            <FloatingCtaButton
              accessibilityLabel={t("dashboard.actions.add_transaction_a11y")}
              iconColor={accentForeground}
              sizeClassName={inSidebar ? railCtaSize : undefined}
              iconSize={inSidebar ? 26 : undefined}
              containerClassName={inSidebar ? "my-2" : "mx-1.5"}
              onPress={handleCtaPress}
            />

            {items.slice(splitIndex).map((route, idx) => renderTab(route, splitIndex + idx))}
          </View>
        </View>
      </View>
    );
  };

  if (inSidebar) {
    const railWidth = NAVIGATION_RAIL_WIDTH + insets.left;
    const rail = (
      <ScrollView
        className={isDocked ? "border-r border-border bg-surface" : undefined}
        style={{ width: railWidth, flexGrow: 0, flexShrink: isDocked ? 0 : 1 }}
        contentContainerStyle={{
          flexGrow: 1,
          justifyContent: "center",
          paddingTop: insets.top + 12,
          paddingBottom: insets.bottom + 12,
          paddingLeft: insets.left + (isDocked ? 0 : 8),
          paddingRight: isDocked ? 0 : 8,
        }}
      >
        {renderTabsBar()}
      </ScrollView>
    );

    if (isDocked) {
      return rail;
    }

    return (
      <View
        pointerEvents="box-none"
        className="absolute bottom-0 left-0 top-0 z-30 justify-center"
        style={{ width: railWidth }}
      >
        {rail}
      </View>
    );
  }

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
              paddingBottom: isDocked ? 0 : bottomPadding,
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
