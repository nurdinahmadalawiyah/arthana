import "@/core/i18n";
import { useEffect, useState } from "react";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { HeroUINativeProvider } from "heroui-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";

import "../global.css";
import { getDatabase } from "@/core/storage/database";
import { restoreThemePreferences } from "@/core/theme/themePreferences";
import { TransactionEntryHost } from "@/features/transactions/presentation/components/AddTransactionSheet";

void SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [isThemeReady, setIsThemeReady] = useState(false);

  useEffect(() => {
    let active = true;
    void restoreThemePreferences().then(() => {
      if (active) setIsThemeReady(true);
    });
    // Initialization logs its own errors and is retried when storage is used.
    void getDatabase().catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (isThemeReady) SplashScreen.hide();
  }, [isThemeReady]);

  if (!isThemeReady) return null;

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
        <TransactionEntryHost />
      </HeroUINativeProvider>
    </GestureHandlerRootView>
  );
}
