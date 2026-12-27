import React, { type ComponentProps } from "react";
import { Button } from "heroui-native/button";
import { ArthanaSpinner } from "./ArthanaSpinner";
import { useThemeColor } from "heroui-native/hooks";

type RawButtonProps = ComponentProps<typeof Button>;

export type ArthanaButtonProps = Omit<RawButtonProps, "feedbackVariant" | "animation"> & {
  feedbackVariant?: "scale-highlight" | "scale-ripple" | "scale";
  animation?: RawButtonProps["animation"];
  isLoading?: boolean;
  loadingColor?: string;
};

export function ArthanaButton({
  variant = "primary",
  size = "lg",
  isIconOnly = false,
  isDisabled = false,
  isLoading = false,
  loadingColor,
  accessibilityLabel,
  accessibilityState,
  className = "",
  children,
  ...props
}: ArthanaButtonProps) {
  const foreground = useThemeColor(
    variant === "primary"
      ? "accent-foreground"
      : variant === "secondary"
        ? "accent-soft-foreground"
        : variant === "danger"
          ? "danger-foreground"
          : variant === "danger-soft"
            ? "danger-soft-foreground"
            : "default-foreground"
  );
  const disabled = isDisabled || isLoading;

  return (
    <Button
      variant={variant}
      size={size}
      isIconOnly={isIconOnly}
      className={`${isIconOnly ? "" : "w-full "}rounded-full ${className}`}
      {...(props as RawButtonProps)}
      isDisabled={disabled}
      accessibilityLabel={
        accessibilityLabel ?? (typeof children === "string" ? children : undefined)
      }
      accessibilityState={
        isLoading ? { disabled: true, busy: true } : (accessibilityState ?? { disabled })
      }
    >
      {isLoading ? (
        <ArthanaSpinner
          aria-hidden
          size={size === "sm" ? "sm" : "md"}
          color={loadingColor ?? foreground}
        />
      ) : typeof children === "string" ? (
        <Button.Label className={`font-semibold`}>{children}</Button.Label>
      ) : (
        children
      )}
    </Button>
  );
}

ArthanaButton.Label = Button.Label;
