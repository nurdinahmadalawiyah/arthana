/// <reference types="jest" />
import "expo-router/testing-library";
import type { PressableProps, ViewProps } from "react-native";
import type { ArthanaBottomSheetProps } from "@/shared/components/ui/ArthanaBottomSheet";
import type { ArthanaTextFieldProps } from "@/shared/components/ui/ArthanaTextField";
import type { ArthanaToastOptions } from "@/shared/components/ui/ArthanaToast";

export const mockToast = {
  show: jest.fn(({ id }: ArthanaToastOptions) => id),
  hide: jest.fn(),
};

// Resolve timing immediately but evaluate the dialog's actual interpolation at each endpoint.
jest.mock("react-native-reanimated/mock", () => ({
  __esModule: true,
  default: {
    View: jest.requireActual("react-native").View,
    createAnimatedComponent: (component: unknown) => component,
  },
  ...jest.requireActual("react-native-reanimated/src/interpolation"),
  Easing: jest.requireActual("react-native").Easing,
  ReduceMotion: { System: "system" },
  useReducedMotion: () => false,
  useAnimatedStyle: (read: () => object) => read(),
  useDerivedValue: (get: () => number) => ({ get }),
  withTiming: (target: number) => target,
}));

// Replace native surfaces while keeping the app's buttons, dialogs, layout branches and inputs interactive.
jest.mock("heroui-native", () => ({
  HeroUINativeProvider: ({ children }: React.PropsWithChildren) => children,
}));
jest.mock("heroui-native/hooks", () => ({
  useThemeColor: (token: string | string[]) =>
    Array.isArray(token) ? token.map(() => "#000") : "#000",
}));
jest.mock("heroui-native/button", () => {
  const { Pressable, Text } = jest.requireActual<typeof import("react-native")>("react-native");
  function Button({ isDisabled, ...props }: PressableProps & { isDisabled?: boolean }) {
    return <Pressable accessibilityRole="button" disabled={isDisabled} {...props} />;
  }
  return { Button: Object.assign(Button, { Label: Text }) };
});
jest.mock("heroui-native/link-button", () => ({
  LinkButton: jest.requireMock("heroui-native/button").Button,
}));
jest.mock("heroui-native/spinner", () => ({
  Spinner: jest.requireActual("react-native").ActivityIndicator,
}));
jest.mock("heroui-native/dialog", () => {
  const { Pressable, Text, View } = jest.requireActual("react-native");
  return {
    Dialog: Object.assign(
      ({ isOpen, children }: { isOpen: boolean; children: React.ReactNode }) =>
        isOpen ? children : null,
      {
        Portal: View,
        Content: (props: ViewProps) => <View {...props} testID="dialog-panel" />,
        Title: Text,
        Description: Text,
        Overlay: Pressable,
      }
    ),
  };
});
jest.mock("heroui-native/surface", () => ({ Surface: jest.requireActual("react-native").View }));
jest.mock("heroui-native/switch", () => ({ Switch: jest.requireActual("react-native").Switch }));
jest.mock("heroui-native/scroll-shadow", () => ({
  ScrollShadow: jest.requireActual("react-native").View,
}));
jest.mock("uniwind", () => ({ useUniwind: jest.fn(() => ({ theme: "light" })) }));
jest.mock("@/shared/components/icons/ArthanaIcon", () => ({ ArthanaIcon: () => null }));
jest.mock("@/shared/components/icons", () => ({ ArthanaIcon: () => null }));
jest.mock("@/shared/components/icons/GoogleIcon", () => ({ GoogleIcon: () => null }));
jest.mock("@/shared/components/ui/ArthanaCatMascot", () => ({
  ArthanaCatMascot: () => null,
  profilePose: {},
}));
jest.mock("@/shared/components/ui/ArthanaGroupedCard", () => ({
  ArthanaGroupedCard: jest.requireActual("react-native").View,
}));
jest.mock("@/shared/components/layout", () => ({
  ...jest.requireActual("@/shared/components/layout/AppBarWrapper"),
  ...jest.requireActual("@/shared/components/layout/BodyWrapper"),
  ...jest.requireActual("@/shared/components/layout/FooterWrapper"),
  ...jest.requireActual("@/shared/components/layout/SettingsContainer"),
  ...jest.requireActual("@/shared/components/layout/HeroSplitLayout"),
}));
jest.mock("@/shared/components/ui", () => {
  const { Pressable, ScrollView, Text, TextInput, View } =
    jest.requireActual<typeof import("react-native")>("react-native");
  return {
    ...jest.requireActual("@/shared/components/ui/ArthanaButton"),
    ...jest.requireActual("@/shared/components/ui/ArthanaSocialButton"),
    ...jest.requireActual("@/shared/components/ui/ArthanaDialog"),
    ...jest.requireActual("@/shared/components/ui/ArthanaInlineActionText"),
    ...jest.requireActual("@/shared/components/ui/ArthanaAvatar"),
    ...jest.requireActual("@/shared/components/ui/SettingsSection"),
    ArthanaHeadline: Text,
    ArthanaSubtitle: Text,
    ArthanaLogo: () => null,
    ArthanaIcon: () => null,
    ArthanaMascotIllustration: () => null,
    ArthanaSheetScrollView: ScrollView,
    ArthanaIconBox: () => null,
    ArthanaLoadingScreen: () => <View accessible accessibilityRole="progressbar" />,
    useArthanaToast: () => mockToast,
    ArthanaTextField: ({ label, isDisabled, ...props }: ArthanaTextFieldProps) => (
      <TextInput accessibilityLabel={label} editable={!isDisabled} {...props} />
    ),
    ArthanaBottomSheet: ({
      isOpen,
      onOpenChange,
      title,
      closeLabel,
      children,
      footer,
      onBeforeDismiss,
    }: ArthanaBottomSheetProps) => {
      if (!isOpen) return null;
      const dismiss = () => {
        if (onBeforeDismiss?.() !== false) onOpenChange(false);
      };
      return (
        <View testID="sheet" onAccessibilityEscape={dismiss}>
          <Text>{title}</Text>
          {closeLabel && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={closeLabel}
              onPress={dismiss}
            />
          )}
          {children}
          {footer}
        </View>
      );
    },
  };
});

jest.mock("expo-localization", () => ({ getLocales: () => [{ languageCode: "id" }] }));
jest.mock("@/core/logger/logger", () => ({
  logException: jest.fn(),
  log: { info: jest.fn(), error: jest.fn() },
}));
jest.mock("@/core/theme/themePreferences", () => ({ restoreThemePreferences: jest.fn() }));
jest.mock("@/core/storage/secureStorage", () => ({
  APP_PREFERENCE_KEYS: {},
  secureStorage: { getItem: async () => null },
  clearAppPreferences: jest.fn(),
}));
jest.mock("@/features/finance/presentation/components/FinanceSaveErrorToast", () => ({
  FinanceSaveErrorToast: () => null,
}));
jest.mock("@/features/quiz/presentation/components/QuizMethodPickerSheet", () => ({
  QuizMethodPickerSheet: () => null,
}));
jest.mock("@/features/quiz/presentation/components/QuizRetakeConfirmDialog", () => ({
  QuizRetakeConfirmDialog: () => null,
}));
jest.mock("@/features/settings/presentation/components/SettingsOptionPickerSheet", () => ({
  SettingsOptionPickerSheet: () => null,
}));
jest.mock("@/features/auth/presentation/services/session-profile-lifecycle", () => ({
  clearProfileCaches: jest.fn(),
  hydrateProfile: jest.fn(),
  resetAppPreferences: jest.fn(),
}));
jest.mock("@/features/auth/data/repositories/google-auth-repository-impl", () => ({
  googleAuthRepositoryImpl: {
    subscribe: jest.fn(),
    getCurrentIdentity: jest.fn(),
    signIn: jest.fn(),
    signOut: jest.fn(),
  },
}));
jest.mock("@/features/auth/data/repositories/local-profile-repository-impl", () => ({
  localProfileRepositoryImpl: {
    getLocalProfile: jest.fn(),
    saveGuestProfile: jest.fn(),
    connectGoogle: jest.fn(),
    disconnectGoogle: jest.fn(),
    deleteLocalProfile: jest.fn(),
    setActiveMethod: jest.fn(),
  },
}));
