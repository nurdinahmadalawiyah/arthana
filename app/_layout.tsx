import "@/core/i18n";
import { useEffect } from "react";
import { Stack } from "expo-router";
import { HeroUINativeProvider } from "heroui-native";
import { Uniwind } from "uniwind";
import { GestureHandlerRootView } from "react-native-gesture-handler";

import "../global.css";
import { getDatabase } from "@/core/storage/database";
import { TransactionEntryHost } from "@/features/transactions/presentation/components/AddTransactionSheet";

export default function RootLayout() {
  useEffect(() => {
    Uniwind.setTheme("dark");
    // Initialization logs its own errors and is retried when storage is used.
    void getDatabase().catch(() => undefined);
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
        <TransactionEntryHost />
      </HeroUINativeProvider>
    </GestureHandlerRootView>
  );
}
