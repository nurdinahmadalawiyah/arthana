import { cloneElement, isValidElement, useState, type ComponentProps } from "react";
import type { ScrollViewProps } from "react-native";
import { ScrollShadow } from "heroui-native/scroll-shadow";

export type ArthanaScrollShadowProps = ComponentProps<typeof ScrollShadow>;

export const DEFAULT_SCROLL_SHADOW_SIZE = 36;
const DEFAULT_HORIZONTAL_SCROLL_SHADOW_SIZE = 24;

export function ArthanaScrollShadow({
  size,
  orientation,
  children,
  isEnabled = true,
  ...props
}: ArthanaScrollShadowProps) {
  const [viewportWidth, setViewportWidth] = useState(0);
  const [contentWidth, setContentWidth] = useState(0);
  const scroll = isValidElement<ScrollViewProps>(children) ? children : null;
  const axis = orientation ?? (scroll?.props.horizontal ? "horizontal" : "vertical");

  if (axis === "horizontal" && scroll) {
    // A fitting row should stay clear even during iOS elastic overscroll.
    return (
      <ScrollShadow
        {...props}
        orientation={axis}
        size={size ?? DEFAULT_HORIZONTAL_SCROLL_SHADOW_SIZE}
        isEnabled={isEnabled && viewportWidth > 0 && contentWidth > viewportWidth}
      >
        {cloneElement(scroll, {
          onLayout: (event) => {
            setViewportWidth(event.nativeEvent.layout.width);
            scroll.props.onLayout?.(event);
          },
          onContentSizeChange: (width, height) => {
            setContentWidth(width);
            scroll.props.onContentSizeChange?.(width, height);
          },
        })}
      </ScrollShadow>
    );
  }

  return (
    <ScrollShadow
      {...props}
      orientation={axis}
      size={size ?? DEFAULT_SCROLL_SHADOW_SIZE}
      isEnabled={isEnabled}
    >
      {children}
    </ScrollShadow>
  );
}
