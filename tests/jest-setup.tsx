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
  FadeIn: { duration: () => ({ delay: () => undefined }) },
  FadeInDown: { duration: () => ({ delay: () => undefined }) },
  ZoomIn: { duration: () => ({ delay: () => undefined }) },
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
jest.mock("heroui-native/menu", () => {
  const { View, Pressable, Text } =
    jest.requireActual<typeof import("react-native")>("react-native");
  return {
    Menu: Object.assign(View, {
      Trigger: ({ children }: React.PropsWithChildren) => children,
      Portal: View,
      Overlay: Pressable,
      Content: View,
      Item: Pressable,
      ItemTitle: Text,
      ItemIndicator: View,
    }),
  };
});
jest.mock("heroui-native/surface", () => ({ Surface: jest.requireActual("react-native").View }));
jest.mock("heroui-native/switch", () => ({ Switch: jest.requireActual("react-native").Switch }));
jest.mock("heroui-native/scroll-shadow", () => ({
  ScrollShadow: jest.requireActual("react-native").View,
}));
jest.mock("heroui-native/radio", () => {
  const { Pressable, View } = jest.requireActual<typeof import("react-native")>("react-native");
  function Radio({
    isSelected = false,
    isDisabled = false,
    isInvalid = false,
    onSelectedChange,
    children,
    ...props
  }: Omit<PressableProps, "children"> & {
    isSelected?: boolean;
    isDisabled?: boolean;
    isInvalid?: boolean;
    onSelectedChange?: (selected: boolean) => void;
    children?:
      | React.ReactNode
      | ((state: {
          isSelected: boolean;
          isDisabled: boolean;
          isInvalid: boolean;
        }) => React.ReactNode);
  }) {
    return (
      <Pressable
        {...props}
        accessibilityRole="radio"
        accessibilityState={{ checked: isSelected, disabled: isDisabled }}
        disabled={isDisabled}
        onPress={() => onSelectedChange?.(true)}
      >
        {typeof children === "function"
          ? children({ isSelected, isDisabled, isInvalid })
          : children}
      </Pressable>
    );
  }
  return { Radio: Object.assign(Radio, { Indicator: View, IndicatorThumb: View }) };
});
jest.mock("heroui-native/radio-group", () => {
  const React = jest.requireActual<typeof import("react")>("react");
  const { Pressable } = jest.requireActual<typeof import("react-native")>("react-native");
  const Selection = React.createContext({ value: "", onValueChange: (_value: string) => {} });
  function RadioGroup({
    value,
    onValueChange,
    children,
  }: React.PropsWithChildren<{ value: string; onValueChange: (value: string) => void }>) {
    return <Selection.Provider value={{ value, onValueChange }}>{children}</Selection.Provider>;
  }
  function Item({
    value,
    children,
    ...props
  }: React.PropsWithChildren<PressableProps & { value: string }>) {
    const selection = React.useContext(Selection);
    return (
      <Pressable
        {...props}
        accessibilityRole="radio"
        accessibilityState={{ checked: selection.value === value }}
        onPress={() => selection.onValueChange(value)}
      >
        {children}
      </Pressable>
    );
  }
  return { RadioGroup: Object.assign(RadioGroup, { Item }) };
});
jest.mock("heroui-native/chip", () => {
  const { View, Pressable, Text } = jest.requireActual("react-native");
  function Chip(props: PressableProps) {
    return props.onPress ? <Pressable {...props} /> : <View {...props} />;
  }
  return { Chip: Object.assign(Chip, { Label: Text }) };
});
jest.mock("heroui-native/text-field", () => ({
  TextField: jest.requireActual("react-native").View,
}));
jest.mock("heroui-native/label", () => ({ Label: jest.requireActual("react-native").Text }));
jest.mock("heroui-native/description", () => ({
  Description: jest.requireActual("react-native").Text,
}));
jest.mock("heroui-native/field-error", () => ({
  FieldError: ({
    isInvalid,
    textProps,
    children,
  }: React.PropsWithChildren<{
    isInvalid?: boolean;
    textProps?: import("react-native").TextProps;
  }>) => {
    const { Text } = jest.requireActual<typeof import("react-native")>("react-native");
    return isInvalid ? <Text {...textProps}>{children}</Text> : null;
  },
}));
jest.mock("heroui-native/input-group", () => {
  const { View, TextInput } = jest.requireActual("react-native");
  return { InputGroup: Object.assign(View, { Prefix: View, Input: TextInput, Suffix: View }) };
});
jest.mock("heroui-native/card", () => {
  const { View, Text } = jest.requireActual("react-native");
  return { Card: Object.assign(View, { Body: View, Title: Text, Description: Text }) };
});
jest.mock("uniwind", () => ({
  useResolveClassNames: jest.fn(() => ({})),
  useUniwind: jest.fn(() => ({ theme: "light", hasAdaptiveThemes: true })),
  Uniwind: { updateCSSVariables: jest.fn(), setTheme: jest.fn() },
}));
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
jest.mock("@/shared/components/ui/ArthanaBottomSheet", () => {
  const { useEffect, useRef } = jest.requireActual<typeof import("react")>("react");
  const { Pressable, Text, View } =
    jest.requireActual<typeof import("react-native")>("react-native");
  return {
    HAS_NATIVE_BOTTOM_SHEET: false,
    ArthanaBottomSheet: ({
      isOpen,
      onOpenChange,
      title,
      closeLabel,
      children,
      footer,
      onBeforeDismiss,
      onDismiss,
      onDismissed,
      overlay,
    }: ArthanaBottomSheetProps) => {
      const wasOpen = useRef(isOpen);
      useEffect(() => {
        const didClose = wasOpen.current && !isOpen;
        wasOpen.current = isOpen;
        if (didClose) onDismissed?.();
      }, [isOpen, onDismissed]);
      if (!isOpen) return null;
      const dismiss = () => {
        if (onBeforeDismiss?.() === false) return;
        onDismiss?.();
        onOpenChange(false);
        wasOpen.current = false;
        onDismissed?.();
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
          {overlay}
        </View>
      );
    },
  };
});
jest.mock("@/shared/components/ui", () => {
  const { ScrollView, Text, TextInput, View } =
    jest.requireActual<typeof import("react-native")>("react-native");
  return {
    ...jest.requireActual("@/shared/components/ui/ArthanaButton"),
    ...jest.requireActual("@/shared/components/ui/ArthanaCard"),
    ...jest.requireActual("@/shared/components/ui/ArthanaFormField"),
    ...jest.requireActual("@/shared/components/ui/ArthanaScrollShadow"),
    ...jest.requireActual("@/shared/components/ui/ArthanaSpinner"),
    ...jest.requireActual("@/shared/components/ui/ArthanaSwitch"),
    ...jest.requireActual("@/shared/components/ui/ArthanaActionMenu"),
    ...jest.requireActual("@/shared/components/ui/ArthanaSocialButton"),
    ...jest.requireActual("@/shared/components/ui/ArthanaDialog"),
    ...jest.requireActual("@/shared/components/ui/ArthanaInlineActionText"),
    ...jest.requireActual("@/shared/components/ui/ArthanaInlineFeedback"),
    ...jest.requireActual("@/shared/components/ui/ArthanaAvatar"),
    ...jest.requireActual("@/shared/components/ui/SettingsSection"),
    ...jest.requireActual("@/shared/components/ui/ArthanaOptionList"),
    ...jest.requireActual("@/shared/components/ui/ArthanaProgressBar"),
    ...jest.requireActual("@/shared/components/ui/ArthanaCurrencyField"),
    ...jest.requireActual("@/shared/components/ui/ArthanaCurrencyKeypad"),
    ...jest.requireActual("@/shared/components/ui/ArthanaChip"),
    ...jest.requireActual("@/shared/components/ui/ArthanaSectionHeader"),
    ...jest.requireActual("@/shared/components/ui/ArthanaActionGroup"),
    ...jest.requireActual("@/shared/components/ui/ArthanaChoiceChip"),
    ...jest.requireActual("@/shared/components/ui/ArthanaCurrencyActions"),
    ...jest.requireActual("@/shared/components/ui/ArthanaFieldLayout"),
    ...jest.requireActual("@/shared/components/ui/ArthanaIconButton"),
    ...jest.requireActual("@/shared/components/ui/ArthanaHeaderIconButton"),
    ...jest.requireActual("@/shared/components/ui/ArthanaIconPicker"),
    ...jest.requireActual("@/shared/components/ui/ArthanaCalendar"),
    ...jest.requireActual("@/shared/components/ui/ArthanaKeypadKey"),
    ...jest.requireActual("@/shared/components/ui/ArthanaListRow"),
    ...jest.requireActual("@/shared/components/ui/ArthanaProgressTrack"),
    ...jest.requireActual("@/shared/components/ui/ArthanaRadio"),
    ...jest.requireActual("@/shared/components/ui/ArthanaLoadingContent"),
    ArthanaGroupedCard: Object.assign(View, { Divider: View }),
    ...jest.requireMock("@/shared/components/ui/ArthanaCatMascot"),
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
    ...jest.requireMock("@/shared/components/ui/ArthanaBottomSheet"),
  };
});

jest.mock("expo-localization", () => ({ getLocales: jest.fn(() => [{ languageCode: "id" }]) }));
jest.mock("@/core/logger/logger", () => ({
  logException: jest.fn(),
  log: { info: jest.fn(), error: jest.fn() },
}));
jest.mock("@/core/theme/themePreferences", () => ({
  ...jest.requireActual("@/core/theme/themePreferences"),
  restoreThemePreferences: jest.fn(),
  setThemeMode: jest.fn(),
}));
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
    updateGreetingName: jest.fn(),
    connectGoogle: jest.fn(),
    disconnectGoogle: jest.fn(),
    deleteLocalProfile: jest.fn(),
    setActiveMethod: jest.fn(),
  },
}));
