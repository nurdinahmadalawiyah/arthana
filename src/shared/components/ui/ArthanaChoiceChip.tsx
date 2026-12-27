import { ArthanaChip, type ArthanaChipProps } from "./ArthanaChip";

export type ArthanaChoiceChipProps = Omit<ArthanaChipProps, "variant" | "color"> & {
  isSelected: boolean;
  selectionRole?: "radio" | "checkbox" | "button";
};

export function ArthanaChoiceChip({
  isSelected,
  selectionRole = "radio",
  ...props
}: ArthanaChoiceChipProps) {
  return (
    <ArthanaChip
      variant={isSelected ? "primary" : "secondary"}
      color={isSelected ? "accent" : "default"}
      accessibilityRole={selectionRole}
      accessibilityState={
        selectionRole === "button" ? { selected: isSelected } : { checked: isSelected }
      }
      {...props}
    />
  );
}

ArthanaChoiceChip.Label = ArthanaChip.Label;
