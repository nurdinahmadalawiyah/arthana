import type { ComponentProps } from "react";
import { View } from "react-native";
import { Radio } from "heroui-native/radio";
import { ArthanaFormField } from "./ArthanaFormField";

export type ArthanaRadioProps = Omit<ComponentProps<typeof Radio>, "children"> & {
  label: string;
};

const MARKER_THUMB_CLASS_NAME = "h-2.5 w-2.5 rounded-full bg-accent-foreground";

function getMarkerClassName(isSelected: boolean, isInvalid = false) {
  const state = isInvalid
    ? isSelected
      ? "border-danger bg-danger"
      : "border-danger bg-transparent"
    : isSelected
      ? "border-accent bg-accent"
      : "border-muted bg-transparent";
  return `h-6 w-6 items-center justify-center rounded-full border-2 ${state}`;
}

export function ArthanaRadio({ label, ...props }: ArthanaRadioProps) {
  return (
    <Radio accessibilityLabel={label} {...props}>
      {({ isSelected, isDisabled, isInvalid }) => (
        <>
          <ArthanaFormField.Label className="flex-1" isDisabled={isDisabled} isInvalid={isInvalid}>
            {label}
          </ArthanaFormField.Label>
          <Radio.Indicator
            background={null}
            className={`${getMarkerClassName(isSelected, isInvalid)} shadow-none ${isDisabled ? "opacity-disabled" : ""}`}
          >
            <Radio.IndicatorThumb className={`${MARKER_THUMB_CLASS_NAME} shadow-none`} />
          </Radio.Indicator>
        </>
      )}
    </Radio>
  );
}

// RadioGroup.Item already owns the selection semantics. Keep the decorative marker inside it.
function RadioMarker({ isSelected }: { isSelected: boolean }) {
  return (
    <View aria-hidden pointerEvents="none" className={getMarkerClassName(isSelected)}>
      {isSelected && <View className={MARKER_THUMB_CLASS_NAME} />}
    </View>
  );
}

ArthanaRadio.Marker = RadioMarker;
