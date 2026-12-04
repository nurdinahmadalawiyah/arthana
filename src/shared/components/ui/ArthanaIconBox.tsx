import React from "react";
import { View } from "react-native";
import { useThemeColor } from "heroui-native/hooks";
import { ArthanaIcon, type ArthanaIconName } from "../icons/ArthanaIcon";

export type ArthanaIconBoxTone = "neutral" | "accent" | "warning";

export interface ArthanaIconBoxProps {
  name: ArthanaIconName;
  tone?: ArthanaIconBoxTone;
  size?: number;
  className?: string;
}

const TONE_BG_CLASS: Record<ArthanaIconBoxTone, string> = {
  neutral: "bg-default/70",
  accent: "bg-accent-soft",
  warning: "bg-warning/15",
};

export function ArthanaIconBox({
  name,
  tone = "neutral",
  size = 20,
  className = "",
}: ArthanaIconBoxProps) {
  const [foregroundColor, accentColor, warningColor] = useThemeColor([
    "foreground",
    "accent",
    "warning",
  ]);

  const iconColor =
    tone === "accent"
      ? accentColor
      : tone === "warning"
        ? warningColor
        : foregroundColor;

  return (
    <View
      className={`h-11 w-11 items-center justify-center rounded-2xl ${TONE_BG_CLASS[tone]} ${className}`}
    >
      <ArthanaIcon name={name} size={size} color={iconColor} />
    </View>
  );
}
