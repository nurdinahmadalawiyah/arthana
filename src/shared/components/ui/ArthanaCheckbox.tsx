import { Checkbox } from "heroui-native/checkbox";
import { ControlField } from "heroui-native/control-field";
import { ArthanaFormField } from "./ArthanaFormField";

export interface ArthanaCheckboxProps {
  label: string;
  isSelected: boolean;
  onSelectedChange: (isSelected: boolean) => void;
  isDisabled?: boolean;
  className?: string;
}

export function ArthanaCheckbox({
  label,
  isSelected,
  onSelectedChange,
  isDisabled = false,
  className,
}: ArthanaCheckboxProps) {
  return (
    <ControlField
      className={className}
      isSelected={isSelected}
      onSelectedChange={onSelectedChange}
      isDisabled={isDisabled}
      accessibilityRole="checkbox"
      accessibilityLabel={label}
      accessibilityState={{ checked: isSelected, disabled: isDisabled }}
    >
      <ArthanaFormField.Label className="flex-1">{label}</ArthanaFormField.Label>
      <ControlField.Indicator
        pointerEvents="none"
        aria-hidden
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        <Checkbox accessible={false} focusable={false} tabIndex={-1} />
      </ControlField.Indicator>
    </ControlField>
  );
}
