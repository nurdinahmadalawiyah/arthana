import { AppState, useWindowDimensions } from "react-native";
import { refreshFinancialState, useFinanceStore } from "@/features/finance/presentation";
import { currentBudgetMonth } from "@/core/utils/date";
import "@/core/i18n";
import { useEffect, useState } from "react";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { HeroUINativeProvider } from "heroui-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import "../global.css";
import { logException } from "@/core/logger/logger";
import { refreshSystemLanguage, restoreLanguagePreference } from "@/core/i18n/language-preferences";
import { restoreThemePreferences } from "@/core/theme/themePreferences";
import { restoreDashboardPattern } from "@/core/theme/dashboard-pattern";
import { GuestNameRecoverySheet } from "@/features/auth/presentation/components/GuestNameRecoverySheet";
import { SessionErrorScreen } from "@/features/auth/presentation/screens/SessionErrorScreen";
import {
  selectGoogleSignIn,
  selectIsGoogleConnected,
  useSessionStore,
} from "@/features/auth/presentation/session-api";
import { initializeSession } from "@/features/auth/presentation/controllers/session-controller";
import { FinanceSaveErrorToast } from "@/features/finance/presentation/components/FinanceSaveErrorToast";
import { ArthanaLoadingScreen } from "@/shared/components/ui";
import { useOnboardingBoundary } from "@/features/onboarding/presentation/hooks/useOnboardingBoundary";
import { ProfilePersonaContext } from "@/shared/hooks/useProfilePersona";
import { resolveProfilePersona } from "@/shared/types/budgeting-persona";
import { useMinimumLoading } from "@/shared/hooks/useMinimumLoading";

void SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  useOnboardingBoundary();
  const persona = useSessionStore((state) => resolveProfilePersona(state.local.profile?.methodId));
  return (
    <ProfilePersonaContext.Provider value={persona}>
      <AppNavigator />
    </ProfilePersonaContext.Provider>
  );
}

function AppNavigator() {
  const [isBooted, setIsBooted] = useState(false);
  const session = useSessionStore((state) => state.local);
  const isGoogleConnected = useSessionStore(selectIsGoogleConnected);
  const isGoogleSigningIn = useSessionStore(selectGoogleSignIn);
  const showLoading = useMinimumLoading(isBooted && session.status === "loading");
  const { width } = useWindowDimensions();
  const safeArea = useSafeAreaInsets();
  const safeWidth = width - safeArea.left - safeArea.right;
  const toastSidePadding = Math.max(16, (safeWidth - 480) / 2);

  useEffect(() => {
    let active = true;
    void Promise.allSettled([
      restoreThemePreferences(),
      restoreDashboardPattern(),
      restoreLanguagePreference(),
      initializeSession(),
    ]).then((results) => {
      for (const result of results) {
        if (result.status === "rejected") logException("[App] restore-startup", result.reason);
      }
      if (active) setIsBooted(true);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (isBooted) SplashScreen.hide();
  }, [isBooted]);

  useEffect(() => {
    const subscription = AppState.addEventListener("change", (status) => {
      if (status === "active" && isBooted) {
        void refreshSystemLanguage().catch((error) =>
          logException("[Preferences] refresh-language", error)
        );
      }
      const finance = useFinanceStore.getState();
      if (status === "active" && finance.isHydrated && finance.budgetMonth !== currentBudgetMonth())
        void refreshFinancialState().catch((error) =>
          logException("[Finance] refresh-month", error)
        );
    });
    return () => subscription.remove();
  }, [isBooted]);

  if (!isBooted) return null;
  const hasProfile = !!session.profile;
  const ready = !!session.profile?.onboarded;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <HeroUINativeProvider
        config={{
          toast: {
            // Custom HeroUI toast insets replace its automatic safe-area padding.
            insets: {
              top: safeArea.top + 12,
              bottom: safeArea.bottom + 12,
              left: safeArea.left + toastSidePadding,
              right: safeArea.right + toastSidePadding,
            },
            maxVisibleToasts: 2,
            maxToasts: 3,
          },
        }}
      >
        <FinanceSaveErrorToast />
        {session.status === "error" ? (
          <SessionErrorScreen failure={session.failure} />
        ) : showLoading ? (
          <ArthanaLoadingScreen />
        ) : (
          <Stack key={session.profile?.id ?? "signed-out"} screenOptions={{ headerShown: false }}>
            <Stack.Screen name="index" />
            <Stack.Protected guard={!ready}>
              <Stack.Screen name="(onboarding)/welcome/index" />
            </Stack.Protected>
            <Stack.Protected guard={!isGoogleConnected}>
              <Stack.Screen name="(onboarding)/auth/index" />
            </Stack.Protected>
            <Stack.Protected guard={hasProfile}>
              <Stack.Screen name="(onboarding)/quiz-intro/index" />
              <Stack.Screen name="(onboarding)/quiz/index" options={{ gestureEnabled: false }} />
              <Stack.Screen
                name="(onboarding)/quiz-loading/index"
                options={{ animation: "fade", animationDuration: 320, gestureEnabled: false }}
              />
              <Stack.Screen
                name="(onboarding)/reveal/index"
                options={{ animation: "fade", animationDuration: 320, gestureEnabled: false }}
              />
              <Stack.Screen name="(onboarding)/income-setup/index" />
              <Stack.Screen name="(onboarding)/budget-preview/index" />
              <Stack.Screen
                name="(onboarding)/cash-setup/index"
                options={{ gestureEnabled: false }}
              />
              <Stack.Protected guard={ready}>
                <Stack.Screen
                  name="(onboarding)/target-setup/index"
                  options={{ gestureEnabled: false }}
                />
                <Stack.Screen
                  name="(onboarding)/setup-complete/index"
                  options={{ gestureEnabled: false }}
                />
                <Stack.Screen name="(tabs)" />
                <Stack.Screen name="profile/index" />
                <Stack.Screen name="settings/index" />
                <Stack.Screen name="budget/index" />
                <Stack.Screen name="financial-report/index" />
                <Stack.Screen name="notifications/index" />
                <Stack.Screen name="achievements/index" />
                <Stack.Screen name="pockets/index" />
                <Stack.Screen name="pocket/[id]/index" />
                <Stack.Screen name="category/[id]/index" />
                <Stack.Screen name="transaction/[id]/index" />
                <Stack.Screen name="add-transaction/index" />
                <Stack.Screen name="goal/[id]/index" />
                <Stack.Protected guard={isGoogleConnected}>
                  <Stack.Screen name="backup/index" />
                  <Stack.Screen name="app-lock-preview/index" />
                </Stack.Protected>
              </Stack.Protected>
            </Stack.Protected>
          </Stack>
        )}
        {!showLoading &&
          !!session.profile &&
          !isGoogleConnected &&
          !isGoogleSigningIn &&
          !session.profile.displayName?.trim() && <GuestNameRecoverySheet />}
      </HeroUINativeProvider>
    </GestureHandlerRootView>
  );
}
