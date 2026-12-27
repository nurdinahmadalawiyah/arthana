import { Pressable, type PressableProps } from "react-native";
import { twMerge } from "tailwind-merge";

export function ArthanaKeypadKey({ className, ...props }: PressableProps) {
  return (
    <Pressable
      accessibilityRole="button"
      {...props}
      className={twMerge(
        "items-center justify-center rounded-xl bg-default active:opacity-70",
        className
      )}
    />
  );
}
