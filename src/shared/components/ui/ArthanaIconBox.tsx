import React, { type ComponentProps } from "react";
import { View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useThemeColor } from "heroui-native/hooks";

export type ArthanaIconBoxTone = "neutral" | "accent" | "warning";

export interface ArthanaIconBoxProps {
  name: ComponentProps<typeof Ionicons>["name"];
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
      <Ionicons name={name} size={size} color={iconColor} />
    </View>
  );
}
