import { useState, type ReactNode } from "react";
import { Keyboard, Modal, Platform, Pressable, ScrollView, Text, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaView } from "react-native-safe-area-context";
import { useThemeColor } from "heroui-native/hooks";
import { SearchField } from "heroui-native/search-field";
import { useTranslation } from "react-i18next";
import { ArthanaIconButton } from "./ArthanaIconButton";
import { ArthanaScrollShadow } from "./ArthanaScrollShadow";
import { ArthanaIcon } from "../icons/ArthanaIcon";
import {
  SINGLE_LINE_FIELD_ANDROID_STYLE,
  SINGLE_LINE_FIELD_TEXT_CLASS_NAME,
} from "./field-text-style";

interface ArthanaSearchProps {
  placeholder: string;
  triggerLabel?: string;
  children: (query: string, close: (afterClose?: () => void) => void) => ReactNode;
}

export function ArthanaSearch({ placeholder, triggerLabel, children }: ArthanaSearchProps) {
  const { t } = useTranslation();
  const [foreground, background] = useThemeColor(["foreground", "background"]);
  const [phase, setPhase] = useState<"closed" | "opening" | "open">("closed");
  const [query, setQuery] = useState("");
  const inputReady = phase === "open";
  const [afterDismiss, setAfterDismiss] = useState<() => void>();

  const open = () => {
    setQuery("");
    setPhase("opening");
  };

  const close = (afterClose?: () => void) => {
    Keyboard.dismiss();
    setPhase("closed");
    // Wait for the iOS modal dismissal before navigating to the selected result.
    if (Platform.OS === "ios") setAfterDismiss(() => afterClose);
    else afterClose?.();
  };

  return (
    <>
      {triggerLabel ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={placeholder}
          hitSlop={4}
          className="min-h-10 max-w-[50%] flex-row items-center justify-center gap-2 rounded-full bg-surface-secondary px-3.5 py-2 active:opacity-70"
          onPress={open}
        >
          <ArthanaIcon name="search" size={20} color={foreground} />
          <Text className="shrink text-sm font-semibold text-foreground">{triggerLabel}</Text>
        </Pressable>
      ) : (
        <ArthanaIconButton
          icon="search"
          variant="surface"
          size="md"
          accessibilityLabel={placeholder}
          hitSlop={4}
          onPress={open}
        />
      )}

      <Modal
        visible={phase !== "closed"}
        presentationStyle="fullScreen"
        animationType="none"
        backdropColor={background}
        supportedOrientations={["portrait", "portrait-upside-down", "landscape"]}
        statusBarTranslucent
        navigationBarTranslucent
        onShow={() => setPhase((current) => (current === "opening" ? "open" : current))}
        onRequestClose={() => close()}
        onDismiss={() => {
          setAfterDismiss(undefined);
          afterDismiss?.();
        }}
      >
        <GestureHandlerRootView style={{ flex: 1 }}>
          <SafeAreaView style={{ flex: 1, backgroundColor: background }}>
            <View className="mx-auto w-full max-w-2xl flex-row items-center gap-2 px-4 py-2">
              <ArthanaIconButton
                icon="back"
                variant="ghost"
                size="lg"
                accessibilityLabel={t("search.close")}
                className="active:bg-surface-secondary"
                onPress={() => close()}
              />
              <SearchField value={query} onChange={setQuery} className="flex-1">
                <SearchField.Group>
                  <SearchField.SearchIcon />
                  {/* Native autoFocus runs on mount, once the modal window can accept keyboard input. */}
                  <SearchField.Input
                    className={`py-0 ${SINGLE_LINE_FIELD_TEXT_CLASS_NAME}`}
                    style={SINGLE_LINE_FIELD_ANDROID_STYLE}
                    key={inputReady ? "active" : "preview"}
                    autoFocus={inputReady}
                    editable={inputReady}
                    placeholder={placeholder}
                    accessibilityLabel={placeholder}
                    autoCapitalize="none"
                    autoCorrect={false}
                  />
                  <SearchField.ClearButton accessibilityLabel={t("search.clear")} />
                </SearchField.Group>
              </SearchField>
            </View>
            <ArthanaScrollShadow className="flex-1" color={background}>
              <ScrollView
                className="flex-1"
                keyboardShouldPersistTaps="handled"
                automaticallyAdjustKeyboardInsets
              >
                <View className="mx-auto w-full max-w-2xl gap-3 px-5 pb-6 pt-2">
                  {children(query, close)}
                </View>
              </ScrollView>
            </ArthanaScrollShadow>
          </SafeAreaView>
        </GestureHandlerRootView>
      </Modal>
    </>
  );
}
