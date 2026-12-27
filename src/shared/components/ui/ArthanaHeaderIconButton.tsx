import { ArthanaIconButton, type ArthanaIconButtonProps } from "./ArthanaIconButton";

export type ArthanaHeaderIconButtonProps = Pick<
  ArthanaIconButtonProps,
  "icon" | "accessibilityLabel" | "onPress"
> & { size?: "sm" | "md" };

export function ArthanaHeaderIconButton(props: ArthanaHeaderIconButtonProps) {
  return <ArthanaIconButton variant="on-accent" {...props} />;
}
