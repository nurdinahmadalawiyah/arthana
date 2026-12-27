import type { ComponentProps } from "react";
import { ScrollShadow } from "heroui-native/scroll-shadow";

export type ArthanaScrollShadowProps = ComponentProps<typeof ScrollShadow>;

export function ArthanaScrollShadow({ size = 36, ...props }: ArthanaScrollShadowProps) {
  return <ScrollShadow size={size} {...props} />;
}
