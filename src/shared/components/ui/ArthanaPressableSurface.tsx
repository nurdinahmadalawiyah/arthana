import type { ReactNode } from "react";
import { Pressable, View, type PressableProps, type ViewProps } from "react-native";

export function ArthanaPressableSurface({
  children,
  onPress,
  pressable,
  ...props
}: Omit<PressableProps, "children"> & { children: ReactNode; pressable?: boolean }) {
  if (!(pressable ?? Boolean(onPress))) {
    const {
      style,
      onLongPress: _onLongPress,
      onPressIn: _onPressIn,
      onPressOut: _onPressOut,
      ...viewProps
    } = props;
    return (
      <View {...(viewProps as ViewProps)} style={typeof style === "function" ? undefined : style}>
        {children}
      </View>
    );
  }
  return (
    <Pressable accessibilityRole="button" {...props} onPress={onPress}>
      {children}
    </Pressable>
  );
}
