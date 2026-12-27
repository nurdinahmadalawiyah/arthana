import { Keyboard, Text, View } from "react-native";
import { useTranslation } from "react-i18next";
import { useDraftSelection } from "@/shared/hooks/useDraftSelection";
import {
  ArthanaBottomSheet,
  ArthanaButton,
  ArthanaSwitch,
  ArthanaTextField,
} from "@/shared/components/ui";
import {
  isValidGuestName,
  MAX_GUEST_NAME_LENGTH,
} from "../../domain/usecases/continue-as-guest-usecase";

interface GreetingNameSheetProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onDismissed: () => void;
  nickname: string;
  useGoogleName: boolean;
  isGoogleConnected: boolean;
  googleName: string | null;
  busy: boolean;
  saving: boolean;
  onSubmit: (nickname: string, useGoogleName: boolean) => void;
}

export function GreetingNameSheet({
  isOpen,
  onOpenChange,
  onDismissed,
  nickname,
  useGoogleName,
  isGoogleConnected,
  googleName,
  busy,
  saving,
  onSubmit,
}: GreetingNameSheetProps) {
  const { t } = useTranslation();
  const googleProfileName = googleName?.trim() ?? "";
  const canUseGoogleName = isGoogleConnected && !!googleProfileName;
  const [draft, setDraft] = useDraftSelection({ nickname, useGoogleName }, isOpen);
  const googleSelected = canUseGoogleName && draft.useGoogleName;
  const valid = googleSelected || isValidGuestName(draft.nickname);
  const disabled = busy || !isOpen;

  function submit() {
    if (!valid || disabled) return;
    Keyboard.dismiss();
    onSubmit(draft.nickname.trim(), googleSelected);
  }

  return (
    <ArthanaBottomSheet
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      onDismissed={onDismissed}
      title={t("dashboard.greeting_name.title")}
      closeLabel={t("login.cancel")}
      avoidKeyboard
      scrollable
      footer={
        <ArthanaButton
          size="md"
          isDisabled={!valid || disabled}
          isLoading={saving}
          onPress={submit}
        >
          {t("dashboard.greeting_name.save")}
        </ArthanaButton>
      }
    >
      {isGoogleConnected && (
        <View className="flex-row items-center gap-3 py-1">
          <View className="flex-1 gap-0.5">
            <Text className="text-[15px] font-semibold text-foreground">
              {t("dashboard.greeting_name.use_google")}
            </Text>
            <Text className="text-[12px] leading-4 text-muted">
              {t(
                canUseGoogleName
                  ? "dashboard.greeting_name.google_description"
                  : "dashboard.greeting_name.google_unavailable"
              )}
            </Text>
          </View>
          <ArthanaSwitch
            accessibilityLabel={t("dashboard.greeting_name.use_google")}
            isDisabled={disabled || !canUseGoogleName}
            isSelected={googleSelected}
            onSelectedChange={(selected) => {
              if (disabled || !canUseGoogleName) return;
              if (selected) Keyboard.dismiss();
              setDraft((current) => ({ ...current, useGoogleName: selected }));
            }}
          />
        </View>
      )}
      <ArthanaTextField
        label={t("login.guest_name.label")}
        placeholder={t("login.guest_name.placeholder")}
        value={googleSelected ? googleProfileName : draft.nickname}
        onChangeText={(value) => setDraft((current) => ({ ...current, nickname: value }))}
        maxLength={MAX_GUEST_NAME_LENGTH}
        autoCapitalize="words"
        autoCorrect={false}
        autoComplete="name"
        returnKeyType="done"
        onSubmitEditing={submit}
        isRequired={!googleSelected}
        isDisabled={disabled || googleSelected}
      />
    </ArthanaBottomSheet>
  );
}
