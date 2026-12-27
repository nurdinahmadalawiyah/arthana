import type { ComponentProps } from "react";
import { Pressable, type ColorValue } from "react-native";
import { useThemeColor } from "heroui-native/hooks";
import { twMerge } from "tailwind-merge";
import { ArthanaIcon, type ArthanaIconName } from "../icons/ArthanaIcon";
import { ArthanaButton } from "./ArthanaButton";

export type ArthanaIconButtonProps = Omit<
  ComponentProps<typeof Pressable>,
  "children" | "style" | "accessibilityLabel"
> & {
  icon: ArthanaIconName;
  accessibilityLabel: string;
  variant?: "secondary" | "on-accent" | "surface" | "ghost";
  size?: "sm" | "md" | "lg";
  iconSize?: number;
  iconColor?: ColorValue;
};

const sizes = {
  sm: { frame: "h-9 w-9", icon: 18 },
  md: { frame: "h-10 w-10", icon: 20 },
  lg: { frame: "h-11 w-11", icon: 22 },
} as const;

const pressableVariants = {
  "on-accent": "border border-accent-foreground/20 bg-accent-foreground/15 active:opacity-75",
  surface: "bg-surface-secondary active:opacity-70",
  ghost: "active:bg-surface disabled:opacity-40",
} as const;

export function ArthanaIconButton({
  icon,
  variant = "secondary",
  size = "md",
  iconSize,
  iconColor,
  className,
  disabled,
  ...props
}: ArthanaIconButtonProps) {
  const color = useThemeColor(variant === "on-accent" ? "accent-foreground" : "foreground");
  const frame = sizes[size];
  const content = (
    <ArthanaIcon name={icon} size={iconSize ?? frame.icon} color={iconColor ?? color} />
  );

  // Keep HeroUI's feedback and asChild/ref contract for action menu triggers.
  if (variant === "secondary") {
    return (
      <ArthanaButton
        {...props}
        variant="secondary"
        size={size === "lg" ? "md" : "sm"}
        isIconOnly
        isDisabled={disabled}
        className={twMerge(frame.frame, className)}
      >
        {content}
      </ArthanaButton>
    );
  }

  return (
    <Pressable
      accessibilityRole="button"
      {...props}
      disabled={disabled}
      className={twMerge(
        frame.frame,
        "items-center justify-center rounded-full",
        pressableVariants[variant],
        className
      )}
    >
      {content}
    </Pressable>
  );
}
