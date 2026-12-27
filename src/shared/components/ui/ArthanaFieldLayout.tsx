import { Text, View, type PressableProps, type TextProps, type ViewProps } from "react-native";
import type { ReactNode } from "react";
import { ArthanaPressableSurface } from "./ArthanaPressableSurface";
import { twMerge } from "tailwind-merge";
import { ArthanaFormField } from "./ArthanaFormField";
import { FIELD_TEXT_CLASS_NAME } from "./field-text-style";

export interface ArthanaFieldLayoutProps extends ViewProps {
  label: string;
  isRequired?: boolean;
  isDisabled?: boolean;
  labelClassName?: string;
}

// Visual field anatomy only: picker controls must not inherit a TextField context.
export function ArthanaFieldLayout({
  label,
  isRequired,
  isDisabled,
  labelClassName,
  className,
  children,
  ...props
}: ArthanaFieldLayoutProps) {
  return (
    <View {...props} className={twMerge("gap-2", className)}>
      <ArthanaFormField.Label
        isRequired={isRequired}
        isDisabled={isDisabled}
        className={labelClassName}
      >
        {label}
      </ArthanaFormField.Label>
      {children}
    </View>
  );
}

export function ArthanaFieldTrigger({
  className,
  variant = "filled",
  ...props
}: Omit<PressableProps, "children"> & {
  children: ReactNode;
  variant?: "filled" | "outlined" | "compact";
}) {
  return (
    <ArthanaPressableSurface
      pressable
      accessibilityRole="button"
      {...props}
      className={twMerge(
        variant === "outlined"
          ? "min-h-13 rounded-2xl border border-border px-4 py-2 active:bg-default/40"
          : variant === "compact"
            ? "min-h-11 shrink flex-row items-center justify-center gap-2 rounded-full px-3 active:opacity-70"
            : "min-h-12 rounded-field bg-default px-3 py-2 active:opacity-80",
        props.disabled && "opacity-disabled",
        className
      )}
    />
  );
}

function FieldValue({
  isPlaceholder = false,
  className,
  ...props
}: TextProps & { isPlaceholder?: boolean }) {
  return (
    <Text
      {...props}
      className={twMerge(
        FIELD_TEXT_CLASS_NAME,
        isPlaceholder && "text-field-placeholder",
        className
      )}
    />
  );
}

ArthanaFieldTrigger.Value = FieldValue;
