import React from "react";
import { Pressable, Text } from "react-native";
import { InputGroup } from "heroui-native/input-group";
import { twMerge } from "tailwind-merge";
import { formatRupiahDisplay, formatRupiahInput, parseRupiahInput } from "@/core/utils/currency";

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
  keypad?: { isOpen: boolean; onOpen: () => void; disabled?: boolean };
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
  const isKeypadActive = keypad?.isOpen && !keypad.disabled;
  const field = (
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
        value={formatRupiahInput(amount)}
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
        amount === null ? undefined : { text: formatRupiahDisplay(amount, prefix) }
      }
      accessibilityState={{ expanded: keypad.isOpen, disabled: keypad.disabled }}
      disabled={keypad.disabled}
      onPress={keypad.onOpen}
    >
      {field}
    </Pressable>
  );
}
