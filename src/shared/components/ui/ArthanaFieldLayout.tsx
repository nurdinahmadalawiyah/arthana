import { Text, View, type PressableProps, type TextProps, type ViewProps } from "react-native";
import type { ReactNode } from "react";
import { ArthanaPressableSurface } from "./ArthanaPressableSurface";
import { twMerge } from "tailwind-merge";
import { ArthanaFormField } from "./ArthanaFormField";
import {
  FIELD_ANDROID_TEXT_STYLE,
  MULTILINE_FIELD_TEXT_CLASS_NAME,
  SINGLE_LINE_FIELD_TEXT_CLASS_NAME,
} from "./field-text-style";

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
  layout = "row",
  ...props
}: Omit<PressableProps, "children"> & {
  children: ReactNode;
  variant?: "filled" | "outlined" | "compact";
  layout?: "row" | "stacked";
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
            ? "min-h-11 shrink justify-center gap-2 rounded-full px-3 active:opacity-70"
            : "min-h-12 rounded-field bg-default px-3 py-2 active:opacity-80",
        layout === "stacked" ? "flex-col justify-center" : "flex-row items-center",
        props.disabled && "opacity-disabled",
        className
      )}
    />
  );
}

function FieldValue({
  isPlaceholder = false,
  multiline = false,
  className,
  style,
  ...props
}: TextProps & { isPlaceholder?: boolean; multiline?: boolean }) {
  return (
    <Text
      {...props}
      className={twMerge(
        multiline ? MULTILINE_FIELD_TEXT_CLASS_NAME : SINGLE_LINE_FIELD_TEXT_CLASS_NAME,
        isPlaceholder && "text-field-placeholder",
        className
      )}
      style={[FIELD_ANDROID_TEXT_STYLE, style]}
    />
  );
}

ArthanaFieldTrigger.Value = FieldValue;
