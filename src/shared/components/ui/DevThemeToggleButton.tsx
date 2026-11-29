import React from "react";
import { View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useThemeColor } from "heroui-native/hooks";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Uniwind, useUniwind } from "uniwind";
import { ArthanaButton } from "./ArthanaButton";

export function DevThemeToggleButton() {
  const { theme } = useUniwind();
  const insets = useSafeAreaInsets();
  const foregroundColor = useThemeColor("foreground");

  if (!__DEV__) {
    return null;
  }

  const isDark = theme === "dark";

  const handleToggle = () => {
    Uniwind.setTheme(isDark ? "light" : "dark");
  };

  return (
    <View
      pointerEvents="box-none"
      style={{
        position: "absolute",
        top: insets.top + 10,
        right: Math.max(insets.right, 16),
        zIndex: 999,
      }}
    >
      <ArthanaButton
        isIconOnly
        variant="secondary"
        size="sm"
        className="h-10 w-10 border border-border bg-surface shadow-md"
        accessibilityLabel={isDark ? "Switch to light mode" : "Switch to dark mode"}
        onPress={handleToggle}
      >
        <Ionicons
          name={isDark ? "sunny-outline" : "moon-outline"}
          size={18}
          color={foregroundColor}
        />
      </ArthanaButton>
    </View>
  );
}
