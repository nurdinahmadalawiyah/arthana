import type { ComponentProps } from "react";
import { View } from "react-native";
import { Radio } from "heroui-native/radio";
import { ArthanaFormField } from "./ArthanaFormField";

export type ArthanaRadioProps = Omit<ComponentProps<typeof Radio>, "children"> & {
  label: string;
};

export function ArthanaRadio({ label, ...props }: ArthanaRadioProps) {
  return (
    <Radio accessibilityLabel={label} {...props}>
      <ArthanaFormField.Label className="flex-1">{label}</ArthanaFormField.Label>
      <Radio.Indicator />
    </Radio>
  );
}

// RadioGroup.Item already owns the selection semantics. Keep the decorative marker inside it.
function RadioMarker({ isSelected }: { isSelected: boolean }) {
  return (
    <View
      aria-hidden
      pointerEvents="none"
      className={`h-6 w-6 items-center justify-center rounded-full border-2 ${isSelected ? "border-accent bg-accent" : "border-muted"}`}
    >
      {isSelected && <View className="h-2.5 w-2.5 rounded-full bg-accent-foreground" />}
    </View>
  );
}

ArthanaRadio.Marker = RadioMarker;
