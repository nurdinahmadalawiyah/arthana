import { useState, type ReactNode } from "react";
import { Keyboard, Modal, Platform, Pressable, ScrollView, Text, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaView } from "react-native-safe-area-context";
import { useThemeColor } from "heroui-native/hooks";
import { SearchField } from "heroui-native/search-field";
import { useTranslation } from "react-i18next";
import { ArthanaIcon } from "../icons/ArthanaIcon";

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

  const close = (afterClose?: () => void) => {
    Keyboard.dismiss();
    setPhase("closed");
    // Wait for the iOS modal dismissal before navigating to the selected result.
    if (Platform.OS === "ios") setAfterDismiss(() => afterClose);
    else afterClose?.();
  };

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={placeholder}
        hitSlop={4}
        className={`flex-row items-center justify-center rounded-full bg-surface-secondary active:opacity-70 ${
          triggerLabel ? "min-h-10 max-w-[50%] gap-2 px-3.5 py-2" : "h-10 w-10"
        }`}
        onPress={() => {
          setQuery("");
          setPhase("opening");
        }}
      >
        <ArthanaIcon name="search" size={20} color={foreground} />
        {triggerLabel && (
          <Text className="shrink text-sm font-semibold text-foreground">{triggerLabel}</Text>
        )}
      </Pressable>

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
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t("search.close")}
                className="h-11 w-11 items-center justify-center rounded-full active:bg-surface-secondary"
                onPress={() => close()}
              >
                <ArthanaIcon name="back" size={22} color={foreground} />
              </Pressable>
              <SearchField value={query} onChange={setQuery} className="flex-1">
                <SearchField.Group>
                  <SearchField.SearchIcon />
                  {/* Native autoFocus runs on mount, once the modal window can accept keyboard input. */}
                  <SearchField.Input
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
            <ScrollView
              className="flex-1"
              keyboardShouldPersistTaps="handled"
              automaticallyAdjustKeyboardInsets
            >
              <View className="mx-auto w-full max-w-2xl gap-3 px-5 pb-6 pt-2">
                {children(query, close)}
              </View>
            </ScrollView>
          </SafeAreaView>
        </GestureHandlerRootView>
      </Modal>
    </>
  );
}
