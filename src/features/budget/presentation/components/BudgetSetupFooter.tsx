import React, { type ComponentProps } from "react";
import { FooterWrapper } from "@/shared/components/layout";
import { ArthanaButton, ArthanaCurrencyKeypad } from "@/shared/components/ui";

interface BudgetSetupFooterProps {
  label: string;
  onPress: () => void;
  isDisabled: boolean;
  accessibilityLabel?: string;
  keypad?: ComponentProps<typeof ArthanaCurrencyKeypad>;
}

export function BudgetSetupFooter({
  label,
  onPress,
  isDisabled,
  accessibilityLabel,
  keypad,
}: BudgetSetupFooterProps) {
  return (
    <FooterWrapper alignOnTablet="center" contentClassName="md:max-w-260 md:items-end">
      {keypad ? (
        <ArthanaCurrencyKeypad {...keypad} />
      ) : (
        <ArthanaButton
          variant="primary"
          size="md"
          className="md:w-80"
          isDisabled={isDisabled}
          accessibilityLabel={accessibilityLabel}
          onPress={onPress}
        >
          {label}
        </ArthanaButton>
      )}
    </FooterWrapper>
  );
}
