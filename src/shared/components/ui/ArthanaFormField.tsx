import type { ComponentProps } from "react";
import { Description } from "heroui-native/description";
import { FieldError } from "heroui-native/field-error";
import { Label } from "heroui-native/label";
import { TextField } from "heroui-native/text-field";
import { twMerge } from "tailwind-merge";

export type ArthanaFormFieldProps = ComponentProps<typeof TextField> & {
  label?: string;
  description?: string;
  descriptionClassName?: string;
  errorMessage?: string;
};

export function ArthanaFormField({
  label,
  description,
  descriptionClassName,
  errorMessage,
  isInvalid = Boolean(errorMessage),
  className,
  children,
  ...props
}: ArthanaFormFieldProps) {
  return (
    <TextField className={twMerge("gap-2", className)} isInvalid={isInvalid} {...props}>
      {label && <Label>{label}</Label>}
      {children}
      {description && (
        <Description className={twMerge("text-sm", descriptionClassName)}>
          {description}
        </Description>
      )}
      {errorMessage && (
        <FieldError
          isInvalid
          textProps={{ accessibilityRole: "alert", accessibilityLiveRegion: "polite" }}
        >
          {errorMessage}
        </FieldError>
      )}
    </TextField>
  );
}

ArthanaFormField.Label = Label;
ArthanaFormField.Description = Description;
