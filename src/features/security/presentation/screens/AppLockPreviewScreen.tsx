import { useEffect, useState } from "react";
import { useThemeColor } from "heroui-native/hooks";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { AppBarWrapper, BodyWrapper } from "@/shared/components/layout";
import {
  ArthanaKeypadKey,
  ArthanaIcon,
  ArthanaIconBox,
  ArthanaLinkButton,
} from "@/shared/components/ui";

const PIN_LENGTH = 6;
const PIN_SLOTS = Array.from({ length: PIN_LENGTH }, (_, index) => index);
const KEYPAD_ROWS = [
  ["1", "2", "3"],
  ["4", "5", "6"],
  ["7", "8", "9"],
  ["fingerprint", "0", "backspace"],
] as const;

interface AppLockPreviewScreenProps {
  backAccessibilityLabel: string;
  onBack: () => void;
  onPinComplete?: () => void;
  showForgotPin: boolean;
}

export function AppLockPreviewScreen({
  backAccessibilityLabel,
  onBack,
  onPinComplete,
  showForgotPin,
}: AppLockPreviewScreenProps) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const [accent, foreground] = useThemeColor(["accent", "foreground"]);
  const [enteredDigits, setEnteredDigits] = useState(0);

  useEffect(() => {
    if (enteredDigits === PIN_LENGTH) onPinComplete?.();
  }, [enteredDigits, onPinComplete]);

  return (
    <BodyWrapper
      scrollable
      withScrollShadow
      noPadding
      header={
        <AppBarWrapper
          fullWidth
          className="mx-auto max-w-2xl px-5"
          title={t("security.app_lock.title")}
          backAccessibilityLabel={backAccessibilityLabel}
          onBackPress={onBack}
        />
      }
    >
      <View
        className="mx-auto w-full max-w-sm grow justify-center gap-8 px-6 pt-5"
        style={{ paddingBottom: Math.max(insets.bottom, 8) }}
      >
        <View className="items-center gap-5">
          <ArthanaIconBox name="lockClosed" tone="accent" boxSize={60} size={27} />
          <View className="items-center gap-1.5">
            <Text
              accessibilityRole="header"
              className="text-center text-[28px] font-extrabold tracking-tight text-foreground"
            >
              {t("security.app_lock.pin_title")}
            </Text>
            <Text className="text-center text-sm leading-5 text-muted">
              {t("security.app_lock.pin_hint", { count: PIN_LENGTH })}
            </Text>
          </View>
          <View
            accessible
            accessibilityRole="progressbar"
            accessibilityValue={{
              text: t("security.app_lock.pin_progress", {
                filled: enteredDigits,
                total: PIN_LENGTH,
              }),
            }}
            className="flex-row items-center gap-3.5"
          >
            {PIN_SLOTS.map((slot) => (
              <View
                key={slot}
                className={`h-3.5 w-3.5 rounded-full border-2 ${
                  slot < enteredDigits ? "border-accent bg-accent" : "border-muted/40 bg-surface"
                }`}
              />
            ))}
          </View>
        </View>

        <View className="gap-2.5">
          {KEYPAD_ROWS.map((row) => (
            <View key={row[0]} className="flex-row gap-2.5">
              {row.map((key) => {
                const isFingerprint = key === "fingerprint";
                const isBackspace = key === "backspace";
                const icon = isFingerprint || isBackspace ? key : undefined;
                const disabled =
                  isFingerprint ||
                  (isBackspace ? enteredDigits === 0 : enteredDigits === PIN_LENGTH);
                return (
                  <ArthanaKeypadKey
                    key={key}
                    accessibilityRole="button"
                    accessibilityState={{ disabled }}
                    accessibilityLabel={icon ? t(`security.app_lock.${icon}`) : key}
                    disabled={disabled}
                    onPress={
                      disabled
                        ? undefined
                        : () =>
                            setEnteredDigits((count) =>
                              isBackspace ? Math.max(0, count - 1) : Math.min(PIN_LENGTH, count + 1)
                            )
                    }
                    className={`min-h-14 flex-1 items-center justify-center rounded-xl px-2 py-2 active:opacity-70 ${
                      isFingerprint ? "bg-accent-soft" : "bg-default"
                    }`}
                  >
                    {icon ? (
                      <ArthanaIcon
                        name={icon}
                        size={24}
                        color={isFingerprint ? accent : foreground}
                      />
                    ) : (
                      <Text className="text-2xl font-semibold tabular-nums text-foreground">
                        {key}
                      </Text>
                    )}
                  </ArthanaKeypadKey>
                );
              })}
            </View>
          ))}
          {showForgotPin && (
            <ArthanaLinkButton className="min-h-11 self-center" isDisabled>
              {t("security.app_lock.forgot_pin")}
            </ArthanaLinkButton>
          )}
        </View>
      </View>
    </BodyWrapper>
  );
}
