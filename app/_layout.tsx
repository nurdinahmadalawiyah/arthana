import "@/core/i18n";
import { useEffect } from "react";
import { Stack } from "expo-router";
import { HeroUINativeProvider } from "heroui-native";
import { Uniwind } from 'uniwind';
import { GestureHandlerRootView } from "react-native-gesture-handler";

import "../global.css";
import { getDatabase } from "@/core/storage/database";
import { DevThemeToggleButton } from "@/shared/components/ui/DevThemeToggleButton";

export default function RootLayout() {
  useEffect(() => {
    Uniwind.setTheme('dark');
    getDatabase();
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <HeroUINativeProvider>
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen
            name="(onboarding)/reveal"
            options={{
              animation: "fade",
              animationDuration: 320,
              gestureEnabled: false,
            }}
          />
        </Stack>
        <DevThemeToggleButton />
      </HeroUINativeProvider>
    </GestureHandlerRootView>
  );
}
