import React, { useEffect, useRef } from "react";
import { AccessibilityInfo, Modal, Pressable, ScrollView, Text, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { useReducedMotion } from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";
import { Dialog } from "heroui-native/dialog";
import { ArthanaButton, type ArthanaButtonProps } from "./ArthanaButton";

export interface ArthanaDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  children?: React.ReactNode;
  footer?: React.ReactNode;
  cancelLabel?: string;
  cancelVariant?: ArthanaButtonProps["variant"];
  cancelSize?: ArthanaButtonProps["size"];
  confirmLabel?: string;
  confirmVariant?: ArthanaButtonProps["variant"];
  confirmSize?: ArthanaButtonProps["size"];
  isConfirmDisabled?: boolean;
  onCancel?: () => void;
  onConfirm?: () => void;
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
  cancelSize,
  confirmLabel,
  confirmVariant = "primary",
  confirmSize,
  isConfirmDisabled = false,
  onCancel,
  onConfirm,
  presentation = "portal",
}: ArthanaDialogProps) {
  const reduceMotion = useReducedMotion();
  const titleRef = useRef<React.ComponentRef<typeof Text>>(null);

  useEffect(() => {
    if (!isOpen || presentation !== "overlay") return;

    const frame = requestAnimationFrame(() => {
      if (titleRef.current) AccessibilityInfo.sendAccessibilityEvent(titleRef.current, "focus");
    });
    return () => cancelAnimationFrame(frame);
  }, [isOpen, presentation]);

  const handleCancel = () => {
    onOpenChange(false);
    onCancel?.();
  };

  const handleConfirm = () => {
    if (isConfirmDisabled) return;
    onOpenChange(false);
    onConfirm?.();
  };

  const isNativeModal = presentation === "modal";
  const actionClassName = isNativeModal ? "h-auto min-h-12 min-w-0 flex-1 px-2 py-2" : "flex-1";
  const sizedActionClassName = isNativeModal ? "min-w-0 flex-1 self-center px-2" : actionClassName;
  const actionFooter =
    footer ??
    ((cancelLabel || confirmLabel) && (
      <View className="flex-row gap-3">
        {cancelLabel && (
          <ArthanaButton
            variant={cancelVariant}
            size={cancelSize ?? "md"}
            className={cancelSize ? sizedActionClassName : actionClassName}
            onPress={handleCancel}
          >
            {cancelLabel}
          </ArthanaButton>
        )}

        {confirmLabel && (
          <ArthanaButton
            variant={confirmVariant}
            size={confirmSize ?? "md"}
            className={confirmSize ? sizedActionClassName : actionClassName}
            isDisabled={isConfirmDisabled}
            onPress={handleConfirm}
          >
            {confirmLabel}
          </ArthanaButton>
        )}
      </View>
    ));

  if (presentation !== "portal") {
    if (!isOpen && !isNativeModal) {
      return null;
    }

    const body = (
      <>
        <View className="gap-2">
          <Text
            ref={titleRef}
            accessible
            accessibilityRole="header"
            className="text-[20px] font-extrabold leading-7 tracking-tight text-foreground"
          >
            {title}
          </Text>
          {description && <Text className="text-[14px] leading-5 text-muted">{description}</Text>}
        </View>

        {children}
      </>
    );
    const overlay = (
      <View
        role={isNativeModal ? undefined : "dialog"}
        accessibilityViewIsModal={!isNativeModal}
        onAccessibilityEscape={isNativeModal ? undefined : handleCancel}
        className={
          isNativeModal
            ? "flex-1 items-center justify-center p-3"
            : "absolute inset-0 items-center justify-center bg-black/60 px-6"
        }
      >
        <Pressable
          style={{ position: "absolute", top: 0, right: 0, bottom: 0, left: 0 }}
          onPress={handleCancel}
          accessibilityRole="button"
          accessibilityLabel={cancelLabel ?? "Close dialog"}
        />

        {isNativeModal ? (
          <View
            accessibilityViewIsModal
            onAccessibilityEscape={handleCancel}
            className="max-h-full w-full max-w-sm rounded-3xl bg-overlay"
          >
            <ScrollView bounces={false} className="shrink" contentContainerClassName="gap-4 p-4">
              {body}
            </ScrollView>
            {actionFooter && <View className="px-4 pb-4">{actionFooter}</View>}
          </View>
        ) : (
          <View className="w-full max-w-90 gap-5 rounded-3xl bg-overlay p-6">
            {body}
            {actionFooter}
          </View>
        )}
      </View>
    );

    return isNativeModal ? (
      <Modal
        visible={isOpen}
        transparent
        animationType={reduceMotion ? "none" : "fade"}
        supportedOrientations={["portrait", "portrait-upside-down", "landscape"]}
        statusBarTranslucent
        navigationBarTranslucent
        onRequestClose={handleCancel}
      >
        <GestureHandlerRootView style={{ flex: 1 }}>
          <View className="flex-1 bg-black/60">
            <SafeAreaView style={{ flex: 1 }}>{overlay}</SafeAreaView>
          </View>
        </GestureHandlerRootView>
      </Modal>
    ) : (
      overlay
    );
  }

  return (
    <Dialog isOpen={isOpen} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay />

        <Dialog.Content className="w-full max-w-90 gap-5 self-center rounded-3xl bg-overlay p-6">
          <View className="gap-2">
            <Dialog.Title className="text-[20px] font-extrabold leading-7 tracking-tight text-foreground">
              {title}
            </Dialog.Title>
            {description && (
              <Dialog.Description className="text-[14px] leading-5 text-muted">
                {description}
              </Dialog.Description>
            )}
          </View>

          {children}
          {actionFooter}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog>
  );
}

export { Dialog };
