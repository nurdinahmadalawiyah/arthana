import React from "react";
import { Pressable, Text, View, type ColorValue } from "react-native";
import { ArthanaInputGroup } from "./ArthanaInputGroup";
import { useThemeColor } from "heroui-native/hooks";
import { twMerge } from "tailwind-merge";
import { formatRupiahDisplay, formatRupiahInput, parseRupiahInput } from "@/core/utils/currency";
import { ArthanaIcon } from "../icons/ArthanaIcon";
import { FIELD_ANDROID_TEXT_STYLE, FIELD_FONT_SIZE_CLASS_NAME } from "./field-text-style";

interface ArthanaCurrencyFieldProps {
  amount: number | null;
  onAmountChange?: (amount: number | null) => void;
  accessibilityLabel: string;
  prefix?: string;
  prefixClassName?: string;
  placeholder?: string;
  variant?: "primary" | "secondary";
  inputClassName?: string;
  suffix?: React.ReactNode;
  keypad?: {
    isOpen: boolean;
    onOpen: () => void;
    disabled?: boolean;
    appearance?: "field" | "prominent";
    prominentForegroundColor?: ColorValue;
  };
}

export function ArthanaCurrencyField({
  amount,
  onAmountChange,
  accessibilityLabel,
  prefix = "Rp",
  prefixClassName = FIELD_FONT_SIZE_CLASS_NAME,
  placeholder = "0",
  variant,
  inputClassName,
  suffix,
  keypad,
}: ArthanaCurrencyFieldProps) {
  const [accent, muted] = useThemeColor(["accent", "muted"]);
  const isKeypadActive = keypad?.isOpen && !keypad.disabled;
  const isProminent = keypad?.appearance === "prominent";
  const prominentForegroundColor = keypad?.prominentForegroundColor;
  const value = formatRupiahInput(amount);
  const showEnteredAmount = Boolean(value) || isKeypadActive;
  const field = isProminent ? (
    <View className="flex-row items-baseline justify-center gap-2.5">
      <Text
        maxFontSizeMultiplier={1.4}
        className="text-xl font-semibold text-foreground"
        style={prominentForegroundColor ? { color: prominentForegroundColor } : undefined}
      >
        {prefix}
      </Text>
      <Text
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.3}
        maxFontSizeMultiplier={1.4}
        className={`shrink text-[52px] font-bold tabular-nums tracking-tight ${showEnteredAmount ? "text-foreground" : "text-muted/60"}`}
        style={prominentForegroundColor ? { color: prominentForegroundColor } : undefined}
      >
        {value || placeholder}
      </Text>
      <ArthanaIcon
        name="edit"
        size={18}
        color={prominentForegroundColor ?? (isKeypadActive ? accent : muted)}
      />
    </View>
  ) : (
    <ArthanaInputGroup
      pointerEvents={keypad ? "none" : undefined}
      accessibilityElementsHidden={!!keypad}
      importantForAccessibility={keypad ? "no-hide-descendants" : undefined}
    >
      <ArthanaInputGroup.Prefix isDecorative>
        <Text
          className={`font-semibold text-muted ${prefixClassName}`}
          style={FIELD_ANDROID_TEXT_STYLE}
        >
          {prefix}
        </Text>
      </ArthanaInputGroup.Prefix>
      <ArthanaInputGroup.Input
        variant={variant}
        value={value}
        onChangeText={
          !keypad && onAmountChange ? (text) => onAmountChange(parseRupiahInput(text)) : undefined
        }
        readOnly={!!keypad || !onAmountChange}
        showSoftInputOnFocus={!keypad}
        keyboardType="number-pad"
        returnKeyType="done"
        placeholder={placeholder}
        className={twMerge(
          "text-[18px] font-bold tabular-nums tracking-tight text-foreground",
          inputClassName,
          isKeypadActive && "ios:outline-accent android:border-accent"
        )}
        editingMode="formatted"
        accessibilityLabel={accessibilityLabel}
      />
      {suffix && <ArthanaInputGroup.Suffix>{suffix}</ArthanaInputGroup.Suffix>}
    </ArthanaInputGroup>
  );

  if (!keypad) return field;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={
        amount === null && !isProminent
          ? undefined
          : { text: formatRupiahDisplay(amount ?? 0, prefix) }
      }
      accessibilityState={{ expanded: keypad.isOpen, disabled: keypad.disabled }}
      disabled={keypad.disabled}
      onPress={keypad.onOpen}
      className={
        isProminent ? "min-h-24 grow justify-center px-5 py-3 active:opacity-70" : undefined
      }
    >
      {field}
    </Pressable>
  );
}
