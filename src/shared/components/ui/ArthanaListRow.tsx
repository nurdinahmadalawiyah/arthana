import type { ReactNode } from "react";
import type { PressableProps } from "react-native";
import { ArthanaPressableSurface } from "./ArthanaPressableSurface";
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
  const interactive = pressable ?? Boolean(props.onPress);
  return (
    <ArthanaPressableSurface
      {...props}
      pressable={interactive}
      className={twMerge(
        interactive && feedback === "background" && "active:bg-default/40",
        layout
      )}
    >
      {children}
    </ArthanaPressableSurface>
  );
}
