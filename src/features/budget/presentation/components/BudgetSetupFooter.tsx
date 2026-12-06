import React from "react";
import { FooterWrapper } from "@/shared/components/layout";
import { ArthanaButton } from "@/shared/components/ui";

interface BudgetSetupFooterProps {
  label: string;
  onPress: () => void;
  isDisabled: boolean;
  accessibilityLabel?: string;
}

export function BudgetSetupFooter({
  label,
  onPress,
  isDisabled,
  accessibilityLabel,
}: BudgetSetupFooterProps) {
  return (
    <FooterWrapper alignOnTablet="center" contentClassName="md:max-w-260 md:items-end">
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
    </FooterWrapper>
  );
}
