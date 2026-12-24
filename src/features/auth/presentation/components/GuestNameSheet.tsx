import { useRef, useState, type ComponentRef } from "react";
import { Keyboard, ScrollView } from "react-native";
import { useTranslation } from "react-i18next";
import { useResponsive } from "@/shared/hooks/useResponsive";
import {
  ArthanaBottomSheet,
  ArthanaButton,
  ArthanaSheetScrollView,
  ArthanaTextField,
} from "@/shared/components/ui";
import {
  isValidGuestName,
  MAX_GUEST_NAME_LENGTH,
} from "../../domain/usecases/continue-as-guest-usecase";

interface GuestNameSheetProps {
  isOpen: boolean;
  initialName?: string;
  isLoading?: boolean;
  requireName?: boolean;
  onOpenChange?: (open: boolean) => void;
  onSubmit: (name: string) => void;
}

export function GuestNameSheet({
  isOpen,
  initialName = "",
  isLoading = false,
  requireName = false,
  onOpenChange,
  onSubmit,
}: GuestNameSheetProps) {
  const { t } = useTranslation();
  const { isTabletLayout } = useResponsive();
  const scrollableRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const [name, setName] = useState(initialName);
  const [wasOpen, setWasOpen] = useState(isOpen);
  if (wasOpen !== isOpen) {
    setWasOpen(isOpen);
    if (isOpen) setName(initialName);
  }
  const valid = isValidGuestName(name);
  const submit = () => {
    if (!valid || isLoading || !isOpen) return;
    Keyboard.dismiss();
    onSubmit(name.trim());
  };

  const nameField = (
    <ArthanaTextField
      label={t("login.guest_name.label")}
      placeholder={t("login.guest_name.placeholder")}
      value={name}
      onChangeText={setName}
      maxLength={MAX_GUEST_NAME_LENGTH}
      autoCapitalize="words"
      autoCorrect={false}
      autoComplete="name"
      returnKeyType="done"
      onSubmitEditing={submit}
      isRequired
      isDisabled={isLoading || !isOpen}
    />
  );

  return (
    <ArthanaBottomSheet
      isOpen={isOpen}
      onOpenChange={(open) => {
        if (!requireName) onOpenChange?.(open);
      }}
      onBeforeDismiss={requireName ? () => false : undefined}
      title={t("login.guest_name.title")}
      description={t("login.guest_name.description")}
      closeLabel={requireName ? null : t("login.cancel")}
      avoidKeyboard
      scrollableRef={scrollableRef}
      footer={
        <ArthanaButton
          size="md"
          isDisabled={!valid || !isOpen}
          isLoading={isLoading}
          onPress={submit}
        >
          {t("login.confirm")}
        </ArthanaButton>
      }
    >
      {isTabletLayout ? (
        nameField
      ) : (
        <ArthanaSheetScrollView
          ref={scrollableRef}
          className="shrink"
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {nameField}
        </ArthanaSheetScrollView>
      )}
    </ArthanaBottomSheet>
  );
}
