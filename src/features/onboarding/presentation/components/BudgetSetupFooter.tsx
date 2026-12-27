import React, { type ComponentProps } from "react";
import { FooterWrapper } from "@/shared/components/layout";
import {
  ArthanaButton,
  ArthanaCurrencyActions,
  ArthanaCurrencyKeypad,
} from "@/shared/components/ui";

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
    <FooterWrapper alignOnTablet="center" contentClassName="tablet:max-w-260 tablet:items-end">
      <ArthanaCurrencyActions keypad={keypad}>
        <ArthanaButton
          variant="primary"
          size="md"
          className="tablet:w-80"
          isDisabled={isDisabled}
          accessibilityLabel={accessibilityLabel}
          onPress={onPress}
        >
          {label}
        </ArthanaButton>
      </ArthanaCurrencyActions>
    </FooterWrapper>
  );
}
