import React from "react";
import { Pressable, Text, View } from "react-native";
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
  confirmLabel?: string;
  confirmVariant?: ArthanaButtonProps["variant"];
  onCancel?: () => void;
  onConfirm?: () => void;
  /**
   * - `"portal"` (default): renders via HeroUI Native `Dialog.Portal`.
   * - `"overlay"`: renders inline as an absolute-fill overlay, ideal for stacking
   *   above an already open `Modal` / `ArthanaBottomSheet` without closing it.
   */
  presentation?: "portal" | "overlay";
}

export function ArthanaDialog({
  isOpen,
  onOpenChange,
  title,
  description,
  children,
  footer,
  cancelLabel,
  confirmLabel,
  confirmVariant = "primary",
  onCancel,
  onConfirm,
  presentation = "portal",
}: ArthanaDialogProps) {
  const handleCancel = () => {
    onOpenChange(false);
    onCancel?.();
  };

  const handleConfirm = () => {
    onOpenChange(false);
    onConfirm?.();
  };

  const actionFooter =
    footer ??
    ((cancelLabel || confirmLabel) && (
      <View className="flex-row gap-3">
        {cancelLabel && (
          <ArthanaButton
            variant="secondary"
            size="md"
            className="flex-1"
            onPress={handleCancel}
          >
            {cancelLabel}
          </ArthanaButton>
        )}

        {confirmLabel && (
          <ArthanaButton
            variant={confirmVariant}
            size="md"
            className="flex-1"
            onPress={handleConfirm}
          >
            {confirmLabel}
          </ArthanaButton>
        )}
      </View>
    ));

  if (presentation === "overlay") {
    if (!isOpen) {
      return null;
    }

    return (
      <View
        style={{ position: "absolute", top: 0, right: 0, bottom: 0, left: 0 }}
        className="items-center justify-center bg-black/60 px-6"
      >
        <Pressable
          style={{ position: "absolute", top: 0, right: 0, bottom: 0, left: 0 }}
          onPress={handleCancel}
          accessibilityRole="button"
          accessibilityLabel={cancelLabel ?? "Close dialog"}
        />

        <View className="w-full max-w-90 gap-5 rounded-3xl bg-overlay p-6">
          <View className="gap-2">
            <Text className="text-[20px] font-extrabold leading-7 tracking-tight text-foreground">
              {title}
            </Text>
            {description && (
              <Text className="text-[14px] leading-5 text-muted">{description}</Text>
            )}
          </View>

          {children}
          {actionFooter}
        </View>
      </View>
    );
  }

  return (
    <Dialog isOpen={isOpen} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay />

        <Dialog.Content className="w-full max-w-90 gap-5 rounded-3xl bg-overlay p-6">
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
