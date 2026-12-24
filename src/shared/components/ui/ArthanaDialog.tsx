import React, { useEffect, useRef, useState } from "react";
import {
  AccessibilityInfo,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  Text,
  View,
} from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { useTranslation } from "react-i18next";
import { useReducedMotion } from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";
import { Dialog } from "heroui-native/dialog";
import { ArthanaButton, type ArthanaButtonProps } from "./ArthanaButton";

const DIALOG_MARGIN = "p-5";
// Keep the native window mounted through HeroUI's 150 ms exit animation.
const NATIVE_DIALOG_EXIT_WINDOW_MS = 180;

export interface ArthanaDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  children?: React.ReactNode;
  footer?: React.ReactNode;
  cancelLabel?: string;
  cancelVariant?: ArthanaButtonProps["variant"];
  confirmLabel?: string;
  confirmVariant?: ArthanaButtonProps["variant"];
  isConfirmDisabled?: boolean;
  onCancel?: () => void;
  onConfirm?: () => void;
  avoidKeyboard?: boolean;
  /**
   * - `"portal"` (default): renders via HeroUI Native `Dialog.Portal`.
   * - `"overlay"`: renders inline as an absolute-fill overlay, ideal for stacking
   *   above an already open `Modal` / `ArthanaBottomSheet` without closing it.
   * - `"modal"`: presents in its own native window above the current sheet or screen.
   */
  presentation?: "portal" | "overlay" | "modal";
}

export function ArthanaDialog({
  isOpen,
  onOpenChange,
  title,
  description,
  children,
  footer,
  cancelLabel,
  cancelVariant = "secondary",
  confirmLabel,
  confirmVariant = "primary",
  isConfirmDisabled = false,
  onCancel,
  onConfirm,
  avoidKeyboard = false,
  presentation = "portal",
}: ArthanaDialogProps) {
  const { t } = useTranslation();
  const isPortal = presentation === "portal";
  const isNativeModal = presentation === "modal";
  const useScrollableBody = isNativeModal || avoidKeyboard;
  const reduceMotion = useReducedMotion();
  const titleRef = useRef<React.ComponentRef<typeof Text>>(null);
  const [viewportHeight, setViewportHeight] = useState<number>();
  const [nativeWindowShown, setNativeWindowShown] = useState(false);

  useEffect(() => {
    if (!isOpen || presentation !== "overlay") return;

    const frame = requestAnimationFrame(() => {
      if (titleRef.current) AccessibilityInfo.sendAccessibilityEvent(titleRef.current, "focus");
    });
    return () => cancelAnimationFrame(frame);
  }, [isOpen, presentation]);

  useEffect(() => {
    if (!nativeWindowShown || (isNativeModal && isOpen)) return;

    const delay = isNativeModal && !reduceMotion ? NATIVE_DIALOG_EXIT_WINDOW_MS : 0;
    const timer = setTimeout(() => setNativeWindowShown(false), delay);
    return () => clearTimeout(timer);
  }, [isNativeModal, isOpen, nativeWindowShown, reduceMotion]);

  const handleCancel = () => {
    onOpenChange(false);
    onCancel?.();
  };

  const handleConfirm = () => {
    if (isConfirmDisabled) return;
    onOpenChange(false);
    onConfirm?.();
  };

  const actionFooter =
    footer ??
    ((cancelLabel || confirmLabel) && (
      <View className="flex-row gap-3">
        {cancelLabel && (
          <ArthanaButton
            variant={cancelVariant}
            size="sm"
            className="min-w-0 flex-1"
            onPress={handleCancel}
          >
            {cancelLabel}
          </ArthanaButton>
        )}

        {confirmLabel && (
          <ArthanaButton
            variant={confirmVariant}
            size="sm"
            className="min-w-0 flex-1"
            isDisabled={isConfirmDisabled}
            onPress={handleConfirm}
          >
            {confirmLabel}
          </ArthanaButton>
        )}
      </View>
    ));

  const body = (
    <>
      <View className="gap-2">
        <Dialog.Title
          ref={titleRef}
          className="text-[20px] font-extrabold leading-7 tracking-tight text-foreground"
        >
          {title}
        </Dialog.Title>
        {description && (
          <Dialog.Description className="text-[14px] leading-5 text-muted">
            {description}
          </Dialog.Description>
        )}
      </View>
      {children}
    </>
  );
  const panel = isOpen && (
    <Dialog.Content
      className="w-full max-w-90 gap-5 self-center rounded-3xl bg-overlay p-6"
      accessibilityViewIsModal
      onAccessibilityEscape={handleCancel}
      isSwipeable={isPortal && !avoidKeyboard}
      style={useScrollableBody ? { maxHeight: viewportHeight } : undefined}
    >
      {useScrollableBody ? (
        <ScrollView
          bounces={false}
          keyboardShouldPersistTaps={avoidKeyboard ? "handled" : undefined}
          className="shrink"
          contentContainerClassName="gap-5"
        >
          {body}
        </ScrollView>
      ) : (
        body
      )}
      {actionFooter}
    </Dialog.Content>
  );
  const viewport = useScrollableBody ? (
    <View
      className="flex-1 justify-center"
      pointerEvents="box-none"
      onLayout={({ nativeEvent }) => setViewportHeight(nativeEvent.layout.height)}
    >
      {panel}
    </View>
  ) : (
    panel
  );
  const content = avoidKeyboard ? (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      enabled={Platform.OS === "ios"}
      behavior="padding"
      pointerEvents="box-none"
    >
      {viewport}
    </KeyboardAvoidingView>
  ) : (
    viewport
  );
  const backdrop = (
    <Dialog.Overlay
      isCloseOnPress={false}
      onPress={handleCancel}
      accessibilityRole="button"
      accessibilityLabel={cancelLabel ?? t("calendar.cancel")}
    />
  );

  if (isPortal) {
    return (
      <Dialog isOpen={isOpen} onOpenChange={onOpenChange}>
        <Dialog.Portal className={DIALOG_MARGIN}>
          {backdrop}
          {content}
        </Dialog.Portal>
      </Dialog>
    );
  }

  if (!isNativeModal) {
    return (
      <Dialog asChild isOpen={isOpen} onOpenChange={onOpenChange}>
        <View
          aria-hidden={!isOpen}
          className={`absolute inset-0 justify-center ${DIALOG_MARGIN}`}
          pointerEvents={isOpen ? "box-none" : "none"}
        >
          {backdrop}
          {content}
        </View>
      </Dialog>
    );
  }

  return (
    <Modal
      visible={isOpen || (nativeWindowShown && !reduceMotion)}
      transparent
      animationType="none"
      supportedOrientations={["portrait", "portrait-upside-down", "landscape"]}
      statusBarTranslucent
      navigationBarTranslucent
      onShow={() => {
        if (isOpen) setNativeWindowShown(true);
      }}
      onRequestClose={() => {
        if (isOpen) handleCancel();
      }}
    >
      <GestureHandlerRootView style={{ flex: 1 }}>
        <Dialog asChild isOpen={isOpen} onOpenChange={onOpenChange}>
          <View className="flex-1" aria-hidden={!isOpen}>
            {backdrop}
            <SafeAreaView style={{ flex: 1 }} pointerEvents="box-none">
              <View className={`flex-1 ${DIALOG_MARGIN}`} pointerEvents="box-none">
                {content}
              </View>
            </SafeAreaView>
          </View>
        </Dialog>
      </GestureHandlerRootView>
    </Modal>
  );
}

export { Dialog };
