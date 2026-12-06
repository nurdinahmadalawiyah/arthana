import React from "react";
import { Text } from "react-native";
import { InputGroup } from "heroui-native/input-group";
import { formatRupiahInput, parseRupiahInput } from "@/core/utils/currency";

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
}: ArthanaCurrencyFieldProps) {
  return (
    <InputGroup>
      <InputGroup.Prefix isDecorative>
        <Text className={`font-semibold text-muted ${prefixClassName}`}>{prefix}</Text>
      </InputGroup.Prefix>
      <InputGroup.Input
        variant={variant}
        value={formatRupiahInput(amount)}
        onChangeText={onAmountChange && ((text) => onAmountChange(parseRupiahInput(text)))}
        readOnly={!onAmountChange}
        keyboardType="number-pad"
        returnKeyType="done"
        placeholder={placeholder}
        className={inputClassName}
        accessibilityLabel={accessibilityLabel}
      />
      {suffix && <InputGroup.Suffix>{suffix}</InputGroup.Suffix>}
    </InputGroup>
  );
}
