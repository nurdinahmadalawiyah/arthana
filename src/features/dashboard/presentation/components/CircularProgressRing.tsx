import React from "react";
import { Text, View } from "react-native";
import { useThemeColor } from "heroui-native/hooks";
import Svg, { Circle } from "react-native-svg";

export interface CircularProgressRingProps {
  percent: number;
  size?: number;
  strokeWidth?: number;
  accessibilityLabel?: string;
}

export function CircularProgressRing({
  percent,
  size = 64,
  strokeWidth = 6,
  accessibilityLabel,
}: CircularProgressRingProps) {
  const [accentColor, trackColor] = useThemeColor(["accent", "default"]);

  const clamped = Math.max(0, Math.min(100, percent));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - clamped / 100);
  const center = size / 2;

  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{ min: 0, max: 100, now: clamped }}
      style={{ width: size, height: size }}
      className="items-center justify-center"
    >
      <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <Circle
          cx={center}
          cy={center}
          r={radius}
          stroke={trackColor}
          strokeWidth={strokeWidth}
          fill="none"
        />
        <Circle
          cx={center}
          cy={center}
          r={radius}
          stroke={accentColor}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          fill="none"
          rotation={-90}
          origin={`${center}, ${center}`}
        />
      </Svg>
      <View className="absolute inset-0 items-center justify-center">
        <Text className="text-[14px] font-extrabold text-foreground">
          {Math.round(clamped)}%
        </Text>
      </View>
    </View>
  );
}
