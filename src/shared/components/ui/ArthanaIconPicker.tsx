import { Pressable, View } from "react-native";
import { Label } from "heroui-native/label";
import type { ArthanaIconName } from "../icons/ArthanaIcon";
import { ArthanaIconBox } from "./ArthanaIconBox";

export interface ArthanaIconPickerProps<TIcon extends ArthanaIconName = ArthanaIconName> {
  label: string;
  icons: readonly TIcon[];
  value: TIcon;
  getIconLabel: (icon: TIcon) => string;
  onValueChange: (icon: TIcon) => void;
  isDisabled?: boolean;
}

export function ArthanaIconPicker<TIcon extends ArthanaIconName>({
  label,
  icons,
  value,
  getIconLabel,
  onValueChange,
  isDisabled = false,
}: ArthanaIconPickerProps<TIcon>) {
  return (
    <View className="gap-2">
      <Label>{label}</Label>
      <View role="radiogroup" accessibilityLabel={label} className="flex-row flex-wrap gap-2">
        {icons.map((icon) => {
          const isSelected = icon === value;
          return (
            <Pressable
              key={icon}
              accessibilityRole="radio"
              accessibilityLabel={getIconLabel(icon)}
              accessibilityState={{ checked: isSelected, disabled: isDisabled }}
              disabled={isDisabled}
              onPress={() => onValueChange(icon)}
              className="active:opacity-80 disabled:opacity-disabled"
            >
              <ArthanaIconBox
                name={icon}
                size={20}
                tone={isSelected ? "accent" : "neutral"}
                className={`rounded-xl border ${isSelected ? "border-accent" : "border-border"}`}
              />
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
