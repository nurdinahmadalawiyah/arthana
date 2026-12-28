import type { ComponentProps, Ref } from "react";
import type { InputRef } from "heroui-native/input";
import { InputGroup } from "heroui-native/input-group";
import { useAndroidTextFieldBackspace } from "@/shared/hooks/useAndroidTextFieldBackspace";
import { insetFieldOutlineStyle } from "./field-focus-style";
import {
  MULTILINE_FIELD_ANDROID_STYLE,
  MULTILINE_FIELD_PADDING_CLASS_NAME,
  SINGLE_LINE_FIELD_ANDROID_STYLE,
} from "./field-text-style";
import { twMerge } from "tailwind-merge";

type GroupInputProps = ComponentProps<typeof InputGroup.Input> & {
  editingMode?: "plain" | "formatted";
  backspaceDisabled?: boolean;
  ref?: Ref<InputRef>;
};

function PlainInput({ ref, backspaceDisabled, ...props }: Omit<GroupInputProps, "editingMode">) {
  const editingProps = useAndroidTextFieldBackspace(props, ref, backspaceDisabled);
  return <InputGroup.Input {...props} {...editingProps} />;
}

function GroupInput({
  editingMode = "plain",
  backspaceDisabled,
  style,
  className,
  ...props
}: GroupInputProps) {
  const singleLine = !props.multiline;
  const inputClassName = twMerge(
    singleLine ? "py-0" : MULTILINE_FIELD_PADDING_CLASS_NAME,
    className
  );
  const inputStyle = [
    singleLine ? SINGLE_LINE_FIELD_ANDROID_STYLE : MULTILINE_FIELD_ANDROID_STYLE,
    insetFieldOutlineStyle,
    style,
  ];
  // A formatted value needs its own cursor mapping; keep its existing native editing
  // untouched until that mapping can be verified on Android IMEs.
  return editingMode === "formatted" ? (
    <InputGroup.Input {...props} className={inputClassName} style={inputStyle} />
  ) : (
    <PlainInput
      {...props}
      className={inputClassName}
      backspaceDisabled={backspaceDisabled}
      style={inputStyle}
    />
  );
}

export function ArthanaInputGroup(props: ComponentProps<typeof InputGroup>) {
  return <InputGroup {...props} />;
}

ArthanaInputGroup.Input = GroupInput;
ArthanaInputGroup.Prefix = InputGroup.Prefix;
ArthanaInputGroup.Suffix = InputGroup.Suffix;
