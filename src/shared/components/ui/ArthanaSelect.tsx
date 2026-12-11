import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import Animated, { cubicBezier, useReducedMotion } from "react-native-reanimated";
import { useThemeColor } from "heroui-native/hooks";
import { Label } from "heroui-native/label";
import { Radio } from "heroui-native/radio";
import { ArthanaIcon } from "../icons/ArthanaIcon";
import { ArthanaCheckbox } from "./ArthanaCheckbox";
import { ArthanaGroupedCard } from "./ArthanaGroupedCard";

interface ArthanaSelectBaseProps {
  label: string;
  placeholder: string;
  options: readonly { value: string; label: string }[];
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  isDisabled?: boolean;
  isRequired?: boolean;
}

export type ArthanaSelectProps = ArthanaSelectBaseProps &
  (
    | { multiple?: false; value: string | null; onValueChange: (value: string) => void }
    | { multiple: true; value: readonly string[]; onValueChange: (value: string[]) => void }
  );

const optionClassName = "gap-3.5 px-4 py-4 active:bg-default/40";
const selectEasing = cubicBezier(0.77, 0, 0.175, 1);

export function ArthanaSelect(props: ArthanaSelectProps) {
  const {
    label,
    placeholder,
    options,
    isOpen,
    onOpenChange,
    isDisabled = false,
    isRequired,
  } = props;
  const foreground = useThemeColor("foreground");
  const reduceMotion = useReducedMotion();
  const [optionsHeight, setOptionsHeight] = useState(0);
  const duration = isOpen ? 170 : 120;
  const transition = {
    transitionDuration: reduceMotion ? 0 : duration,
    transitionTimingFunction: selectEasing,
  };
  const selection = props.multiple ? props.value : props.value === null ? [] : [props.value];
  const selectedLabel = selection
    .map((value) => options.find((option) => option.value === value)?.label)
    .filter(Boolean)
    .join(", ");
  const displayValue = selectedLabel || placeholder;

  return (
    <View>
      <Label className="mb-2" isRequired={isRequired}>
        {label}
      </Label>
      <Pressable
        role="combobox"
        accessibilityLabel={label}
        accessibilityValue={{ text: displayValue }}
        accessibilityState={{ expanded: isOpen, disabled: isDisabled }}
        disabled={isDisabled}
        onPress={() => onOpenChange(!isOpen)}
        className="min-h-12 flex-row items-center gap-3 rounded-field bg-default px-3 py-2 disabled:opacity-disabled"
      >
        <Text className="flex-1 text-base text-foreground">{displayValue}</Text>
        <Animated.View
          aria-hidden
          style={{
            transform: [{ rotate: isOpen ? "180deg" : "0deg" }],
            transitionProperty: "transform",
            ...transition,
          }}
        >
          <ArthanaIcon name="chevronDown" size={19} color={foreground} />
        </Animated.View>
      </Pressable>
      <Animated.View
        aria-hidden={!isOpen}
        pointerEvents={isOpen ? "auto" : "none"}
        className="overflow-hidden"
        style={{
          height: isOpen ? optionsHeight : 0,
          opacity: isOpen ? 1 : 0,
          transitionProperty: ["height", "opacity"],
          ...transition,
        }}
      >
        <Animated.View
          className="absolute inset-x-0 top-0 pt-2"
          onLayout={({ nativeEvent }) => setOptionsHeight(nativeEvent.layout.height)}
          style={{
            transform: [{ translateY: isOpen || reduceMotion ? 0 : -4 }],
            transitionProperty: "transform",
            ...transition,
          }}
        >
          <ArthanaGroupedCard className="bg-surface-secondary">
            <View role={props.multiple ? "group" : "radiogroup"} accessibilityLabel={label}>
              {options.map((option, index) => {
                const selected = selection.includes(option.value);
                return (
                  <View key={option.value}>
                    {index > 0 && <ArthanaGroupedCard.Divider />}
                    {props.multiple ? (
                      <ArthanaCheckbox
                        label={option.label}
                        isSelected={selected}
                        isDisabled={isDisabled}
                        className={optionClassName}
                        onSelectedChange={(checked) => {
                          if (checked === selected) return;
                          props.onValueChange(
                            checked
                              ? [...props.value, option.value]
                              : props.value.filter((value) => value !== option.value)
                          );
                        }}
                      />
                    ) : (
                      <Radio
                        accessibilityLabel={option.label}
                        isSelected={selected}
                        isDisabled={isDisabled}
                        className={optionClassName}
                        onSelectedChange={() => {
                          if (!selected) props.onValueChange(option.value);
                          onOpenChange(false);
                        }}
                      >
                        <Label className="flex-1">{option.label}</Label>
                        <Radio.Indicator />
                      </Radio>
                    )}
                  </View>
                );
              })}
            </View>
          </ArthanaGroupedCard>
        </Animated.View>
      </Animated.View>
    </View>
  );
}
