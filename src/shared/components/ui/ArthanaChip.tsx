import React, { type ComponentProps } from "react";
import { Chip } from "heroui-native/chip";

type RawChipProps = ComponentProps<typeof Chip>;

export type ArthanaChipProps = RawChipProps;

export function ArthanaChip({
  variant = "secondary",
  color = "default",
  size = "md",
  className = "",
  children,
  ...props
}: ArthanaChipProps) {
  return (
    <Chip
      variant={variant}
      color={color}
      size={size}
      className={className}
      {...props}
    >
      {typeof children === "string" ? (
        <Chip.Label className="font-semibold">{children}</Chip.Label>
      ) : (
        children
      )}
    </Chip>
  );
}

export { Chip };
