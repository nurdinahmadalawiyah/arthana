import React from "react";
import { Pressable, Text, View } from "react-native";
import { InputGroup } from "heroui-native/input-group";
import { useThemeColor } from "heroui-native/hooks";
import { twMerge } from "tailwind-merge";
import { formatRupiahDisplay, formatRupiahInput, parseRupiahInput } from "@/core/utils/currency";
import { ArthanaIcon } from "../icons/ArthanaIcon";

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
  };
}

export function ArthanaCurrencyField({
  amount,
  onAmountChange,
  accessibilityLabel,
  prefix = "Rp",
  prefixClassName = "text-base",
  placeholder = "0",
  variant,
  inputClassName,
  suffix,
  keypad,
}: ArthanaCurrencyFieldProps) {
  const foreground = useThemeColor("foreground");
  const isKeypadActive = keypad?.isOpen && !keypad.disabled;
  const isProminent = keypad?.appearance === "prominent";
  const value = formatRupiahInput(amount);
  const field = isProminent ? (
    <View className="gap-1">
      <View className="flex-row items-center justify-between gap-2">
        <Text className="flex-1 text-sm font-semibold text-foreground">{accessibilityLabel}</Text>
        <View className="h-8 w-8 items-center justify-center rounded-full bg-accent/15">
          <ArthanaIcon name="edit" size={17} color={foreground} />
        </View>
      </View>
      <View className="flex-row items-baseline gap-2">
        <Text maxFontSizeMultiplier={1.6} className="text-xl font-bold text-foreground">
          {prefix}
        </Text>
        <Text
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.35}
          maxFontSizeMultiplier={1.6}
          className="shrink text-[48px] font-extrabold tabular-nums tracking-tight text-foreground tablet:text-[52px]"
        >
          {value || placeholder}
        </Text>
      </View>
    </View>
  ) : (
    <InputGroup
      pointerEvents={keypad ? "none" : undefined}
      accessibilityElementsHidden={!!keypad}
      importantForAccessibility={keypad ? "no-hide-descendants" : undefined}
    >
      <InputGroup.Prefix isDecorative>
        <Text className={`font-semibold text-muted ${prefixClassName}`}>{prefix}</Text>
      </InputGroup.Prefix>
      <InputGroup.Input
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
          inputClassName,
          isKeypadActive && "ios:outline-accent android:border-accent"
        )}
        accessibilityLabel={accessibilityLabel}
      />
      {suffix && <InputGroup.Suffix>{suffix}</InputGroup.Suffix>}
    </InputGroup>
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
        isProminent
          ? `rounded-3xl border bg-accent-soft px-4 py-3 active:opacity-80 ${isKeypadActive ? "border-accent" : "border-accent/25"}`
          : undefined
      }
    >
      {field}
    </Pressable>
  );
}
