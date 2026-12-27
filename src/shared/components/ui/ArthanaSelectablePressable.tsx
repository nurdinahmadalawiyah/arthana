import type { ReactNode } from "react";
import type { PressableProps } from "react-native";
import { ArthanaPressableSurface } from "./ArthanaPressableSurface";

export type SelectionRole = "radio" | "checkbox" | "button";
export function getSelectionAccessibilityState(
  role: SelectionRole,
  isSelected?: boolean,
  state?: PressableProps["accessibilityState"],
  disabled?: boolean
) {
  return {
    ...state,
    ...(isSelected === undefined
      ? {}
      : role === "button"
        ? { selected: isSelected }
        : { checked: isSelected }),
    ...(disabled === undefined ? {} : { disabled }),
  };
}
export function ArthanaSelectablePressable({
  selectionRole = "radio",
  isSelected,
  accessibilityState,
  disabled,
  onPress,
  children,
  ...props
}: Omit<PressableProps, "children" | "accessibilityRole"> & {
  selectionRole?: SelectionRole;
  isSelected?: boolean;
  children: ReactNode;
}) {
  if (!onPress) return <ArthanaPressableSurface {...props}>{children}</ArthanaPressableSurface>;
  return (
    <ArthanaPressableSurface
      {...props}
      accessibilityRole={selectionRole}
      accessibilityState={getSelectionAccessibilityState(
        selectionRole,
        isSelected,
        accessibilityState,
        disabled
      )}
      disabled={disabled}
      onPress={onPress}
    >
      {children}
    </ArthanaPressableSurface>
  );
}
