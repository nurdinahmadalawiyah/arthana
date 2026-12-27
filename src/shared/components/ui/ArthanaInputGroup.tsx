import type { ComponentProps, Ref } from "react";
import type { InputRef } from "heroui-native/input";
import { InputGroup } from "heroui-native/input-group";
import { useAndroidTextFieldBackspace } from "@/shared/hooks/useAndroidTextFieldBackspace";
import { insetFieldOutlineStyle } from "./field-focus-style";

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
  ...props
}: GroupInputProps) {
  const inputStyle = insetFieldOutlineStyle ? [insetFieldOutlineStyle, style] : style;
  // A formatted value needs its own cursor mapping; keep its existing native editing
  // untouched until that mapping can be verified on Android IMEs.
  return editingMode === "formatted" ? (
    <InputGroup.Input {...props} style={inputStyle} />
  ) : (
    <PlainInput {...props} backspaceDisabled={backspaceDisabled} style={inputStyle} />
  );
}

export function ArthanaInputGroup(props: ComponentProps<typeof InputGroup>) {
  return <InputGroup {...props} />;
}

ArthanaInputGroup.Input = GroupInput;
ArthanaInputGroup.Prefix = InputGroup.Prefix;
ArthanaInputGroup.Suffix = InputGroup.Suffix;
