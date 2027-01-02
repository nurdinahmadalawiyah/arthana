import { ArthanaSelectablePressable } from "@/shared/components/ui/ArthanaSelectablePressable";
import { View } from "react-native";
import { ArthanaFieldLayout } from "./ArthanaFieldLayout";
import type { ArthanaIconName } from "../icons/ArthanaIcon";
import { ArthanaIconBox } from "./ArthanaIconBox";

export interface ArthanaIconPickerProps<TIcon extends ArthanaIconName = ArthanaIconName> {
  label: string;
  icons: readonly TIcon[];
  value: TIcon;
  getIconLabel: (icon: TIcon) => string;
  onValueChange: (icon: TIcon) => void;
  isDisabled?: boolean;
  showLabel?: boolean;
}

export function ArthanaIconPicker<TIcon extends ArthanaIconName>({
  label,
  icons,
  value,
  getIconLabel,
  onValueChange,
  isDisabled = false,
  showLabel = true,
}: ArthanaIconPickerProps<TIcon>) {
  const choices = (
    <View role="radiogroup" accessibilityLabel={label} className="flex-row flex-wrap gap-2">
      {icons.map((icon) => {
        const isSelected = icon === value;
        return (
          <ArthanaSelectablePressable
            key={icon}
            selectionRole="radio"
            accessibilityLabel={getIconLabel(icon)}
            isSelected={isSelected}
            disabled={isDisabled}
            onPress={() => onValueChange(icon)}
            className={isDisabled ? "opacity-disabled" : "active:opacity-80"}
          >
            <ArthanaIconBox
              name={icon}
              size={21}
              tone={isSelected ? "accent" : "neutral"}
              className={`rounded-2xl border ${isSelected ? "border-accent" : "border-border bg-default"}`}
            />
          </ArthanaSelectablePressable>
        );
      })}
    </View>
  );

  return showLabel ? (
    <ArthanaFieldLayout label={label} isDisabled={isDisabled}>
      {choices}
    </ArthanaFieldLayout>
  ) : (
    choices
  );
}
