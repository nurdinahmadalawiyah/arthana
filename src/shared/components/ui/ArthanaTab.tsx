import type { ViewStyle } from "react-native";
import { useThemeColor } from "heroui-native/hooks";
import { Tabs } from "heroui-native/tabs";
import { ArthanaIcon, type ArthanaIconName } from "../icons/ArthanaIcon";

const TRACK_INSET = 3;
const ICON_SIZE = 14;

function labelTypography(hasIcon: boolean) {
  return hasIcon ? "text-[13px] leading-5" : "text-sm leading-5";
}

export interface ArthanaTabProps<Value extends string> {
  items: readonly { value: Value; label: string; iconName?: ArthanaIconName }[];
  value: Value;
  onValueChange: (value: Value) => void;
  accessibilityLabel?: string;
  triggerClassName?: string;
  trackVariant?: "default" | "surface";
  /** Give every tab the same width, with a per-tab limit or enough width to fill the track. */
  preferredTabWidth?: number | "fill";
}

export function ArthanaTab<Value extends string>({
  items,
  value,
  onValueChange,
  accessibilityLabel,
  triggerClassName = "min-h-8",
  trackVariant = "default",
  preferredTabWidth,
}: ArthanaTabProps<Value>) {
  const surfaceTrack = trackVariant === "surface";
  const [selectedIconColor, inactiveIconColor] = useThemeColor(["accent-foreground", "muted"]);
  const hasEqualWidths = preferredTabWidth !== undefined && items.length > 0;
  const equalTriggerStyle: ViewStyle | undefined = hasEqualWidths
    ? { width: `${100 / items.length}%`, flexGrow: 0, flexShrink: 0 }
    : undefined;

  return (
    <Tabs
      style={hasEqualWidths ? { width: "100%" } : undefined}
      value={value}
      onValueChange={(nextValue) => {
        const item = items.find(({ value }) => value === nextValue);
        if (item) onValueChange(item.value);
      }}
    >
      <Tabs.List
        accessibilityLabel={accessibilityLabel}
        background={surfaceTrack ? null : undefined}
        className={`w-full items-stretch gap-0.5 rounded-full ${surfaceTrack ? "bg-surface" : ""}`}
        style={
          hasEqualWidths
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
        <Tabs.Indicator
          className="rounded-full bg-accent shadow-none"
          style={{ top: TRACK_INSET }}
        />
        {items.map((item) => {
          const isActive = item.value === value;

          return (
            <Tabs.Trigger
              key={item.value}
              value={item.value}
              accessibilityLabel={item.iconName ? item.label : undefined}
              className={`min-w-0 px-0.5 py-1 ${hasEqualWidths ? "" : "flex-1"} ${item.iconName ? "gap-0.5" : ""} ${triggerClassName}`}
              style={equalTriggerStyle}
            >
              {item.iconName && (
                <ArthanaIcon
                  name={item.iconName}
                  size={ICON_SIZE}
                  color={isActive ? selectedIconColor : inactiveIconColor}
                />
              )}
              <Tabs.Label
                numberOfLines={item.iconName ? 1 : undefined}
                adjustsFontSizeToFit={item.iconName ? true : undefined}
                minimumFontScale={item.iconName ? 0.8 : undefined}
                className={`shrink text-center ${labelTypography(Boolean(item.iconName))} ${isActive ? "text-accent-foreground" : ""}`}
              >
                {item.label}
              </Tabs.Label>
            </Tabs.Trigger>
          );
        })}
      </Tabs.List>
    </Tabs>
  );
}
