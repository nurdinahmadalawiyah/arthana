import type { ReactNode } from "react";
import { Pressable, View, type PressableProps, type ViewProps } from "react-native";

export function ArthanaPressableSurface({
  children,
  onPress,
  ...props
}: Omit<PressableProps, "children"> & { children: ReactNode }) {
  if (!onPress) return <View {...(props as ViewProps)}>{children}</View>;
  return (
    <Pressable accessibilityRole="button" {...props} onPress={onPress}>
      {children}
    </Pressable>
  );
}
