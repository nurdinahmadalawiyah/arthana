import { getSelectionAccessibilityState, type SelectionRole } from "./ArthanaSelectablePressable";
import { ArthanaChip, type ArthanaChipProps } from "./ArthanaChip";

export type ArthanaChoiceChipProps = Omit<ArthanaChipProps, "variant" | "color"> & {
  isSelected: boolean;
  selectionRole?: SelectionRole;
};

export function ArthanaChoiceChip({
  isSelected,
  selectionRole = "radio",
  accessibilityState,
  ...props
}: ArthanaChoiceChipProps) {
  return (
    <ArthanaChip
      variant={isSelected ? "primary" : "secondary"}
      color={isSelected ? "accent" : "default"}
      {...props}
      accessibilityRole={selectionRole}
      accessibilityState={getSelectionAccessibilityState(
        selectionRole,
        isSelected,
        accessibilityState
      )}
    />
  );
}

ArthanaChoiceChip.Label = ArthanaChip.Label;
