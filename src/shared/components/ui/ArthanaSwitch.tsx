import type { ComponentProps } from "react";
import { Switch } from "heroui-native/switch";

export type ArthanaSwitchProps = Omit<
  ComponentProps<typeof Switch>,
  "accessibilityLabel" | "isSelected" | "onSelectedChange"
> & {
  accessibilityLabel: string;
  isSelected: boolean;
  onSelectedChange: (selected: boolean) => void;
};

export function ArthanaSwitch(props: ArthanaSwitchProps) {
  return <Switch {...props} />;
}
