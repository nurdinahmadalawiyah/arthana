import type { ReactNode, Ref } from "react";
import { View } from "react-native";
import { useThemeColor } from "heroui-native/hooks";
import type { InputProps, InputRef } from "heroui-native/input";
import { ArthanaInputGroup } from "./ArthanaInputGroup";
import { twMerge } from "tailwind-merge";
import { ArthanaIcon, type ArthanaIconName } from "../icons/ArthanaIcon";
import { ArthanaFormField } from "./ArthanaFormField";
import {
  MULTILINE_FIELD_PREFIX_CLASS_NAME,
  MULTILINE_FIELD_TEXT_CLASS_NAME,
  SINGLE_LINE_FIELD_TEXT_CLASS_NAME,
} from "./field-text-style";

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
  style,
  ...inputProps
}: ArthanaTextFieldProps) {
  const muted = useThemeColor("muted");

  return (
    <ArthanaFormField
      label={label}
      errorMessage={errorMessage}
      isRequired={isRequired}
      isDisabled={isDisabled}
      isInvalid={isInvalid}
    >
      <View className="flex-row items-center gap-2">
        <ArthanaInputGroup className="min-w-0 flex-1">
          <ArthanaInputGroup.Input
            {...inputProps}
            ref={ref}
            backspaceDisabled={isDisabled}
            variant={variant}
            accessibilityLabel={accessibilityLabel}
            className={twMerge(
              inputProps.multiline
                ? MULTILINE_FIELD_TEXT_CLASS_NAME
                : SINGLE_LINE_FIELD_TEXT_CLASS_NAME,
              className,
              prefixIcon && "ps-10"
            )}
            style={style}
          />
          {/* Keep the prefix mounted so InputGroup clears its padding when the icon is removed. */}
          <ArthanaInputGroup.Prefix
            isDecorative
            className={twMerge(
              prefixIcon ? "w-10 pe-2" : "w-0 px-0",
              prefixIcon && inputProps.multiline && MULTILINE_FIELD_PREFIX_CLASS_NAME
            )}
          >
            {prefixIcon && <ArthanaIcon name={prefixIcon} color={muted} />}
          </ArthanaInputGroup.Prefix>
        </ArthanaInputGroup>
        {trailingContent}
      </View>
    </ArthanaFormField>
  );
}
