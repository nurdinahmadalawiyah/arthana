import type { ComponentProps } from "react";
import { Pressable, type ColorValue } from "react-native";
import { useThemeColor } from "heroui-native/hooks";
import { twMerge } from "tailwind-merge";
import { ArthanaIcon, type ArthanaIconName } from "../icons/ArthanaIcon";
import { ArthanaButton } from "./ArthanaButton";

export type ArthanaIconButtonProps = Omit<
  ComponentProps<typeof Pressable>,
  "children" | "accessibilityLabel" | "style"
> & {
  icon: ArthanaIconName;
  accessibilityLabel: string;
  variant?: "secondary" | "on-accent" | "surface" | "ghost" | "primary" | "bare";
  style?: ComponentProps<typeof Pressable>["style"];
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
  "on-accent":
    "border border-on-primary-border bg-on-primary-button active:bg-on-primary-button-pressed",
  surface: "bg-surface-secondary active:opacity-70",
  primary: "bg-accent",
  bare: "active:opacity-60",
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
  style,
  accessibilityState,
  ...props
}: ArthanaIconButtonProps) {
  const color = useThemeColor(
    variant === "on-accent" || variant === "primary" ? "accent-foreground" : "foreground"
  );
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
        accessibilityState={accessibilityState}
        style={style as ComponentProps<typeof ArthanaButton>["style"]}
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
      accessibilityState={{
        ...accessibilityState,
        disabled: disabled ?? accessibilityState?.disabled,
      }}
      style={style}
      className={twMerge(
        frame.frame,
        variant === "bare"
          ? "items-center justify-center"
          : "items-center justify-center rounded-full",
        disabled && "opacity-40",
        pressableVariants[variant],
        className
      )}
    >
      {content}
    </Pressable>
  );
}
