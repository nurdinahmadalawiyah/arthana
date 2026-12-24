import { useState } from "react";
import { Keyboard, View } from "react-native";
import { useTranslation } from "react-i18next";
import Animated, {
  Easing,
  Extrapolation,
  interpolate,
  ReduceMotion,
  useAnimatedStyle,
  useDerivedValue,
  withTiming,
} from "react-native-reanimated";
import { toFailure } from "@/core/errors";
import {
  ArthanaButton,
  ArthanaDialog,
  ArthanaTextField,
  useArthanaToast,
} from "@/shared/components/ui";
import { RESET_CONFIRMATION_WORD } from "@/features/auth/domain/usecases/reset-local-data-usecase";
import { resetLocalData } from "@/features/auth/presentation/controllers/session-controller";
import { selectBusy, useSessionStore } from "@/features/auth/presentation/store/session-store";

const FOOTER_BUTTON_GAP = 12;

export interface FactoryResetDialogProps {
  isOpen: boolean;
  onClose: () => void;
}

export function FactoryResetDialog({ isOpen, onClose }: FactoryResetDialogProps) {
  const { t, i18n } = useTranslation();
  const { show } = useArthanaToast();
  const [confirmation, setConfirmation] = useState("");
  const busy = useSessionStore(selectBusy);
  const resetting = useSessionStore((state) => state.operation === "reset-local-data");
  const isConfirmationValid = confirmation === RESET_CONFIRMATION_WORD;
  const canConfirm = isOpen && isConfirmationValid && !busy;
  const confirmProgress = useDerivedValue(() => {
    if (!isOpen) return 0;
    return withTiming(isConfirmationValid ? 1 : 0, {
      duration: 220,
      easing: Easing.out(Easing.cubic),
      reduceMotion: ReduceMotion.System,
    });
  });
  const confirmStyle = useAnimatedStyle(() => {
    const progress = confirmProgress.get();
    return {
      flexGrow: progress,
      marginStart: progress * FOOTER_BUTTON_GAP,
      opacity: interpolate(progress, [0.55, 1], [0, 1], Extrapolation.CLAMP),
      pointerEvents: isConfirmationValid && progress === 1 ? "auto" : "none",
    };
  });

  const close = () => {
    Keyboard.dismiss();
    setConfirmation("");
    onClose();
  };

  const cancel = () => {
    if (useSessionStore.getState().operation !== "reset-local-data") close();
  };

  const confirmReset = async () => {
    if (!canConfirm) return;
    Keyboard.dismiss();
    try {
      const { googleSessionCleared } = await resetLocalData(confirmation);
      if (!googleSessionCleared) {
        show({
          variant: "warning",
          title: i18n.t("settings.factory_reset.google_sign_out_warning"),
        });
      }
    } catch (error) {
      close();
      const failure = toFailure(error);
      show({
        variant: "danger",
        title: t(
          failure.code === "session-operation-in-progress"
            ? "login.operation_in_progress"
            : "settings.factory_reset.failed"
        ),
      });
    }
  };

  return (
    <ArthanaDialog
      avoidKeyboard
      isOpen={isOpen}
      onOpenChange={(open) => {
        if (!open) cancel();
      }}
      title={t("settings.factory_reset.confirm_title")}
      description={t("settings.factory_reset.confirm_body")}
      cancelLabel={t("login.cancel")}
      footer={
        <View className="flex-row">
          <View className="min-w-0 flex-1">
            <ArthanaButton variant="secondary" size="sm" isDisabled={resetting} onPress={cancel}>
              {t("login.cancel")}
            </ArthanaButton>
          </View>
          <Animated.View
            aria-hidden={!isConfirmationValid}
            className="min-w-0 basis-0 overflow-hidden"
            style={confirmStyle}
          >
            <ArthanaButton
              variant="danger"
              size="sm"
              isDisabled={!canConfirm}
              isLoading={resetting}
              accessibilityLabel={t(
                resetting ? "settings.factory_reset.in_progress" : "settings.factory_reset.confirm"
              )}
              onPress={() => void confirmReset()}
            >
              {t("settings.factory_reset.confirm")}
            </ArthanaButton>
          </Animated.View>
        </View>
      }
    >
      <ArthanaTextField
        label={t("settings.factory_reset.confirm_input", { word: RESET_CONFIRMATION_WORD })}
        value={confirmation}
        onChangeText={setConfirmation}
        autoCapitalize="characters"
        autoComplete="off"
        autoCorrect={false}
        spellCheck={false}
        returnKeyType="done"
        isDisabled={resetting}
      />
    </ArthanaDialog>
  );
}
