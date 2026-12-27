import type { ReactNode } from "react";
import { Text, View, type TextProps } from "react-native";
import { twMerge } from "tailwind-merge";

export function ArthanaInlineFeedback({
  variant = "info",
  children,
  action,
  className,
  containerClassName,
  ...props
}: TextProps & {
  variant?: "info" | "warning" | "error";
  children: ReactNode;
  action?: ReactNode;
  containerClassName?: string;
}) {
  const text = (
    <Text
      accessibilityRole={variant === "error" ? "alert" : undefined}
      accessibilityLiveRegion={variant === "error" ? undefined : "polite"}
      {...props}
      className={twMerge(
        "text-sm",
        variant === "error" ? "text-danger" : variant === "warning" ? "text-warning" : "text-muted",
        className
      )}
    >
      {children}
    </Text>
  );
  return action ? (
    <View className={twMerge("items-start gap-1", containerClassName)}>
      {text}
      {action}
    </View>
  ) : (
    text
  );
}
