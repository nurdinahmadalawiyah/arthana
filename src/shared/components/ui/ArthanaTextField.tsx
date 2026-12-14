import type { ReactNode, Ref } from "react";
import { View } from "react-native";
import { FieldError } from "heroui-native/field-error";
import { useThemeColor } from "heroui-native/hooks";
import type { InputProps, InputRef } from "heroui-native/input";
import { InputGroup } from "heroui-native/input-group";
import { Label } from "heroui-native/label";
import { TextField } from "heroui-native/text-field";
import { twMerge } from "tailwind-merge";
import { ArthanaIcon, type ArthanaIconName } from "../icons/ArthanaIcon";

export type ArthanaTextFieldProps = Omit<InputProps, "children" | "containerClassName"> & {
  prefixIcon?: ArthanaIconName;
  isRequired?: boolean;
  errorMessage?: string;
  trailingContent?: ReactNode;
  ref?: Ref<InputRef>;
} & ({ label: string } | { label?: never; accessibilityLabel: string });

export function ArthanaTextField({
  label,
  prefixIcon,
  accessibilityLabel = label,
  variant = "secondary",
  isRequired,
  isDisabled,
  errorMessage,
  isInvalid = Boolean(errorMessage),
  trailingContent,
  ref,
  className,
  ...inputProps
}: ArthanaTextFieldProps) {
  const muted = useThemeColor("muted");

  return (
    <TextField
      className="gap-2"
      isRequired={isRequired}
      isDisabled={isDisabled}
      isInvalid={isInvalid}
    >
      {label && <Label>{label}</Label>}
      <View className="flex-row items-center gap-2">
        <InputGroup className="min-w-0 flex-1">
          <InputGroup.Input
            {...inputProps}
            ref={ref}
            variant={variant}
            accessibilityLabel={accessibilityLabel}
            className={twMerge(className, prefixIcon && "ps-10")}
          />
          {/* Keep the prefix mounted so InputGroup clears its padding when the icon is removed. */}
          <InputGroup.Prefix isDecorative className={prefixIcon ? "w-10 pe-2" : "w-0 px-0"}>
            {prefixIcon && <ArthanaIcon name={prefixIcon} color={muted} />}
          </InputGroup.Prefix>
        </InputGroup>
        {trailingContent}
      </View>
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
