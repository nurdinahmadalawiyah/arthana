import { Pressable, View, type PressableProps, type ViewProps } from "react-native";
import { twMerge } from "tailwind-merge";
import { ArthanaFormField } from "./ArthanaFormField";

export interface ArthanaFieldLayoutProps extends ViewProps {
  label: string;
  isRequired?: boolean;
  labelClassName?: string;
}

// Visual field anatomy only: picker controls must not inherit a TextField context.
export function ArthanaFieldLayout({
  label,
  isRequired,
  labelClassName,
  className,
  children,
  ...props
}: ArthanaFieldLayoutProps) {
  return (
    <View {...props} className={twMerge("gap-2", className)}>
      <ArthanaFormField.Label isRequired={isRequired} className={labelClassName}>
        {label}
      </ArthanaFormField.Label>
      {children}
    </View>
  );
}

export function ArthanaFieldTrigger({ className, ...props }: PressableProps) {
  return (
    <Pressable
      accessibilityRole="button"
      {...props}
      className={twMerge("min-h-12 rounded-field bg-default px-3 py-2", className)}
    />
  );
}
