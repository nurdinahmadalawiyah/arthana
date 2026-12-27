import type { ReactNode } from "react";
import React from "react";
import { View, type ColorValue } from "react-native";
import { useThemeColor } from "heroui-native/hooks";
import { twMerge } from "tailwind-merge";
import { ArthanaIcon, type ArthanaIconName } from "../icons/ArthanaIcon";

export type ArthanaIconBoxTone = "neutral" | "accent" | "warning";

export type ArthanaIconBoxProps = (
  { name: ArthanaIconName; children?: never } | { name?: never; children: ReactNode }
) & {
  tone?: ArthanaIconBoxTone;
  size?: number;
  boxSize?: number;
  className?: string;
  iconColor?: ColorValue;
  backgroundColor?: ColorValue;
};

const TONE_BG_CLASS: Record<ArthanaIconBoxTone, string> = {
  neutral: "bg-default/70",
  accent: "bg-accent-soft",
  warning: "bg-warning/15",
};

export function ArthanaIconBox({
  name,
  children,
  tone = "neutral",
  size = 20,
  boxSize,
  className = "",
  iconColor,
  backgroundColor,
}: ArthanaIconBoxProps) {
  const [foregroundColor, accentColor, warningColor] = useThemeColor([
    "foreground",
    "accent",
    "warning",
  ]);

  const toneColor =
    tone === "accent" ? accentColor : tone === "warning" ? warningColor : foregroundColor;

  return (
    <View
      className={twMerge(
        "h-11 w-11 items-center justify-center rounded-2xl",
        TONE_BG_CLASS[tone],
        className
      )}
      style={[
        boxSize !== undefined && { width: boxSize, height: boxSize },
        backgroundColor ? { backgroundColor } : undefined,
      ]}
    >
      {name ? <ArthanaIcon name={name} size={size} color={iconColor ?? toneColor} /> : children}
    </View>
  );
}
