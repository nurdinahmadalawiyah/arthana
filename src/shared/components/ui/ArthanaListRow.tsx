import type { ReactNode } from "react";
import { Pressable, View, type PressableProps, type ViewProps } from "react-native";
import { twMerge } from "tailwind-merge";

export const LIST_ROW_INSETS = "gap-3.5 px-4 py-4";

type ContentProps = {
  children: ReactNode;
  className?: string;
};

export type ArthanaListRowProps = ContentProps &
  Omit<PressableProps, "children"> & {
    pressable?: boolean;
    feedback?: "background" | "none";
  };

export function ArthanaListRow({
  children,
  className,
  pressable,
  feedback = "background",
  ...props
}: ArthanaListRowProps) {
  const layout = twMerge("flex-row items-center", LIST_ROW_INSETS, className);
  if (pressable ?? Boolean(props.onPress)) {
    return (
      <Pressable
        accessibilityRole="button"
        {...(props as PressableProps)}
        className={twMerge(feedback === "background" && "active:bg-default/40", layout)}
      >
        {children}
      </Pressable>
    );
  }
  return (
    <View {...(props as ViewProps)} className={layout}>
      {children}
    </View>
  );
}
