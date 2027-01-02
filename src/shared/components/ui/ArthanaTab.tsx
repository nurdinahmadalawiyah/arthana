import { useState } from "react";
import { I18nManager, type ViewStyle } from "react-native";
import Animated, { LinearTransition, ReduceMotion } from "react-native-reanimated";
import { useThemeColor } from "heroui-native/hooks";
import { Tabs } from "heroui-native/tabs";
import {
  TAB_PILL_SPRING_CONFIG,
  useTabItemMotion,
  useTabPillMotion,
} from "@/shared/hooks/useTabMotion";
import { ArthanaIcon, type ArthanaIconName } from "../icons/ArthanaIcon";

const TRACK_INSET = 3;
const ICON_SIZE = 14;
const ADAPTIVE_ICON_SIZE = 18;
const ADAPTIVE_ICON_TAB_WIDTH = 44;
const ADAPTIVE_SELECTED_TAB_WIDTH = 120;

const tabPillSpring = { type: "spring", config: TAB_PILL_SPRING_CONFIG } as const;
const adaptiveLayoutTransition = LinearTransition.springify()
  .damping(TAB_PILL_SPRING_CONFIG.damping)
  .stiffness(TAB_PILL_SPRING_CONFIG.stiffness)
  .mass(TAB_PILL_SPRING_CONFIG.mass)
  .reduceMotion(ReduceMotion.System);
const AnimatedTabTrigger = Animated.createAnimatedComponent(Tabs.Trigger);
// The adaptive indicator is computed from the track, not intermediate trigger layouts.
const skipTriggerMeasurement = () => undefined;

function labelTypography(hasIcon: boolean) {
  return hasIcon ? "text-[13px] leading-5" : "text-sm leading-5";
}

interface ArthanaTabItem<Value extends string = string> {
  value: Value;
  label: string;
  iconName?: ArthanaIconName;
  accessibilityLabel?: string;
}

export interface ArthanaTabProps<Value extends string> {
  items: readonly ArthanaTabItem<Value>[];
  value: Value;
  onValueChange: (value: Value) => void;
  accessibilityLabel?: string;
  isDisabled?: boolean;
  triggerClassName?: string;
  trackVariant?: "default" | "surface";
  /** Give every tab the same width, with a per-tab limit or enough width to fill the track. */
  preferredTabWidth?: number | "fill";
  /** Reserve a stable compact track; the selected tab shows its label, others show their icons. */
  labelMode?: "all" | "selected";
}

function AdaptiveTabTrigger({
  item,
  isActive,
  isDisabled,
  iconColor,
  triggerClassName,
}: {
  item: ArthanaTabItem;
  isActive: boolean;
  isDisabled: boolean;
  iconColor: string;
  triggerClassName: string;
}) {
  const showLabel = isActive || !item.iconName;
  const { contentStyle, onPressIn, onPressOut } = useTabItemMotion(isActive);

  return (
    <AnimatedTabTrigger
      value={item.value}
      isDisabled={isDisabled}
      accessibilityLabel={item.accessibilityLabel ?? item.label}
      onPressIn={onPressIn}
      onPressOut={onPressOut}
      onLayout={skipTriggerMeasurement}
      layout={adaptiveLayoutTransition}
      className={`min-w-0 overflow-hidden py-1 ${showLabel ? "px-2" : "px-0.5"} ${triggerClassName}`}
      style={
        showLabel
          ? { minWidth: ADAPTIVE_ICON_TAB_WIDTH, flexBasis: 0, flexGrow: 1, flexShrink: 1 }
          : { width: ADAPTIVE_ICON_TAB_WIDTH, flexGrow: 0, flexShrink: 0 }
      }
    >
      <Animated.View
        className="max-w-full min-w-0 flex-row items-center justify-center gap-1"
        style={contentStyle}
      >
        {item.iconName && (
          <ArthanaIcon name={item.iconName} size={ADAPTIVE_ICON_SIZE} color={iconColor} />
        )}
        {showLabel && (
          <Tabs.Label
            numberOfLines={item.iconName ? 1 : undefined}
            adjustsFontSizeToFit={item.iconName ? true : undefined}
            minimumFontScale={item.iconName ? 0.8 : undefined}
            className={`shrink text-center ${labelTypography(Boolean(item.iconName))} ${isActive ? "text-accent-foreground" : ""}`}
          >
            {item.label}
          </Tabs.Label>
        )}
      </Animated.View>
    </AnimatedTabTrigger>
  );
}

function StandardTabTrigger({
  item,
  isActive,
  isDisabled,
  iconColor,
  triggerClassName,
  hasEqualWidths,
  triggerStyle,
}: {
  item: ArthanaTabItem;
  isActive: boolean;
  isDisabled: boolean;
  iconColor: string;
  triggerClassName: string;
  hasEqualWidths: boolean;
  triggerStyle?: ViewStyle;
}) {
  // Match the bottom navigation's press animation without changing the existing
  // resting scale, opacity or content layout of standard tabs.
  const { contentStyle, onPressIn, onPressOut } = useTabItemMotion(isActive, false);

  return (
    <AnimatedTabTrigger
      value={item.value}
      isDisabled={isDisabled}
      accessibilityLabel={item.accessibilityLabel ?? (item.iconName ? item.label : undefined)}
      onPressIn={onPressIn}
      onPressOut={onPressOut}
      className={`min-w-0 px-0.5 py-1 ${hasEqualWidths ? "" : "flex-1"} ${item.iconName ? "gap-0.5" : ""} ${triggerClassName}`}
      style={[triggerStyle, contentStyle]}
    >
      {item.iconName && <ArthanaIcon name={item.iconName} size={ICON_SIZE} color={iconColor} />}
      <Tabs.Label
        numberOfLines={item.iconName ? 1 : undefined}
        adjustsFontSizeToFit={item.iconName ? true : undefined}
        minimumFontScale={item.iconName ? 0.8 : undefined}
        className={`shrink text-center ${labelTypography(Boolean(item.iconName))} ${isActive ? "text-accent-foreground" : ""}`}
      >
        {item.label}
      </Tabs.Label>
    </AnimatedTabTrigger>
  );
}

export function ArthanaTab<Value extends string>({
  items,
  value,
  onValueChange,
  accessibilityLabel,
  isDisabled = false,
  triggerClassName = "min-h-8",
  trackVariant = "default",
  preferredTabWidth,
  labelMode = "all",
}: ArthanaTabProps<Value>) {
  const surfaceTrack = trackVariant === "surface";
  const [selectedIconColor, inactiveIconColor] = useThemeColor(["accent-foreground", "muted"]);
  const expandSelected = labelMode === "selected";
  const [trackSize, setTrackSize] = useState({ width: 0, height: 0 });
  const hasEqualWidths = !expandSelected && preferredTabWidth !== undefined && items.length > 0;
  const adaptiveTrackWidth =
    ADAPTIVE_SELECTED_TAB_WIDTH +
    Math.max(0, items.length - 1) * ADAPTIVE_ICON_TAB_WIDTH +
    TRACK_INSET * 2;
  const equalTriggerStyle: ViewStyle | undefined = hasEqualWidths
    ? { width: `${100 / items.length}%`, flexGrow: 0, flexShrink: 0 }
    : undefined;
  const activeIndex = items.findIndex((item) => item.value === value);
  const expandedCount = items.filter((item) => item.value === value || !item.iconName).length;
  const expandedWidth = Math.max(
    ADAPTIVE_ICON_TAB_WIDTH,
    (trackSize.width - TRACK_INSET * 2 - (items.length - expandedCount) * ADAPTIVE_ICON_TAB_WIDTH) /
      Math.max(1, expandedCount)
  );
  const activeOffset = items.slice(0, activeIndex).reduce((offset, item) => {
    return offset + (item.iconName ? ADAPTIVE_ICON_TAB_WIDTH : expandedWidth);
  }, TRACK_INSET);
  const adaptiveMeasurement =
    expandSelected && activeIndex >= 0 && trackSize.width > 0 && trackSize.height > TRACK_INSET * 2
      ? {
          offset: I18nManager.isRTL ? -activeOffset : activeOffset,
          width: expandedWidth,
          height: trackSize.height - TRACK_INSET * 2,
        }
      : undefined;
  const adaptiveIndicatorStyle = useTabPillMotion(adaptiveMeasurement, "adaptive");

  return (
    <Tabs
      style={
        expandSelected
          ? { alignSelf: "center", width: adaptiveTrackWidth, maxWidth: "100%" }
          : hasEqualWidths
            ? { width: "100%" }
            : undefined
      }
      value={value}
      onValueChange={(nextValue) => {
        const item = items.find(({ value }) => value === nextValue);
        if (item && !isDisabled) onValueChange(item.value);
      }}
    >
      <Tabs.List
        accessibilityLabel={accessibilityLabel}
        background={surfaceTrack ? null : undefined}
        onLayout={
          expandSelected
            ? ({
                nativeEvent: {
                  layout: { width, height },
                },
              }) => {
                setTrackSize((previous) =>
                  previous.width === width && previous.height === height
                    ? previous
                    : { width, height }
                );
              }
            : undefined
        }
        className={`w-full items-stretch gap-0.5 rounded-full ${surfaceTrack ? "bg-surface" : ""}`}
        style={
          expandSelected
            ? { alignSelf: "center", width: "100%", padding: TRACK_INSET, columnGap: 0 }
            : hasEqualWidths
              ? {
                  alignSelf: "center",
                  width: "100%",
                  maxWidth:
                    typeof preferredTabWidth === "number"
                      ? preferredTabWidth * items.length + TRACK_INSET * 2
                      : undefined,
                  padding: TRACK_INSET,
                  columnGap: 0,
                }
              : { padding: TRACK_INSET }
        }
      >
        {expandSelected ? (
          adaptiveMeasurement && (
            <Animated.View
              pointerEvents="none"
              aria-hidden
              className="absolute rounded-full bg-accent"
              style={[{ start: 0, top: TRACK_INSET }, adaptiveIndicatorStyle]}
            />
          )
        ) : (
          <Tabs.Indicator
            className="rounded-full bg-accent shadow-none"
            style={{ top: TRACK_INSET }}
            animation={{ translateX: tabPillSpring, width: tabPillSpring, height: tabPillSpring }}
          />
        )}
        {items.map((item) => {
          const isActive = item.value === value;
          const iconColor = isActive ? selectedIconColor : inactiveIconColor;

          if (expandSelected) {
            return (
              <AdaptiveTabTrigger
                key={item.value}
                item={item}
                isActive={isActive}
                isDisabled={isDisabled}
                iconColor={iconColor}
                triggerClassName={triggerClassName}
              />
            );
          }

          return (
            <StandardTabTrigger
              key={item.value}
              item={item}
              isActive={isActive}
              isDisabled={isDisabled}
              iconColor={iconColor}
              triggerClassName={triggerClassName}
              hasEqualWidths={hasEqualWidths}
              triggerStyle={equalTriggerStyle}
            />
          );
        })}
      </Tabs.List>
    </Tabs>
  );
}
