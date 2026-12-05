import React from "react";
import { View } from "react-native";

export function SettingsContainer({ children }: { children: React.ReactNode }) {
  return (
    <View className="mx-auto w-full max-w-2xl gap-5 pt-3 pb-8">
      {children}
    </View>
  );
}