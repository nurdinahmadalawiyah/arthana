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
  appearance?: "default" | "rounded";
}

export function ArthanaIconPicker<TIcon extends ArthanaIconName>({
  label,
  icons,
  value,
  getIconLabel,
  onValueChange,
  isDisabled = false,
  appearance = "default",
}: ArthanaIconPickerProps<TIcon>) {
  return (
    <ArthanaFieldLayout label={label}>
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
              className="active:opacity-80 disabled:opacity-disabled"
            >
              <ArthanaIconBox
                name={icon}
                size={appearance === "rounded" ? 21 : 20}
                tone={isSelected ? "accent" : "neutral"}
                className={`border ${appearance === "rounded" ? "rounded-2xl" : "rounded-xl"} ${isSelected ? "border-accent" : appearance === "rounded" ? "border-border bg-default" : "border-border"}`}
              />
            </ArthanaSelectablePressable>
          );
        })}
      </View>
    </ArthanaFieldLayout>
  );
}
