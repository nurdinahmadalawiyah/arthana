import { useState } from "react";
import { View } from "react-native";
import Animated, { cubicBezier, useReducedMotion } from "react-native-reanimated";
import { useThemeColor } from "heroui-native/hooks";
import { ArthanaRadio } from "./ArthanaRadio";
import { ArthanaFieldLayout, ArthanaFieldTrigger } from "./ArthanaFieldLayout";
import { LIST_ROW_INSETS } from "./ArthanaListRow";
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

const optionClassName = `${LIST_ROW_INSETS} active:bg-default/40`;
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
  const muted = useThemeColor("muted");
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
    <ArthanaFieldLayout
      label={label}
      isRequired={isRequired}
      isDisabled={isDisabled}
      labelClassName="mb-2"
      className="gap-0"
    >
      <ArthanaFieldTrigger
        role="combobox"
        accessibilityLabel={label}
        accessibilityValue={{ text: displayValue }}
        accessibilityState={{ expanded: isOpen, disabled: isDisabled }}
        disabled={isDisabled}
        onPress={() => onOpenChange(!isOpen)}
        className="gap-3"
      >
        <ArthanaFieldTrigger.Value
          className="min-w-0 flex-1"
          isPlaceholder={!selectedLabel}
          multiline={props.multiple}
        >
          {displayValue}
        </ArthanaFieldTrigger.Value>
        <Animated.View
          aria-hidden
          style={{
            transform: [{ rotate: isOpen ? "180deg" : "0deg" }],
            transitionProperty: "transform",
            ...transition,
          }}
        >
          <ArthanaIcon name="chevronDown" size={19} color={muted} />
        </Animated.View>
      </ArthanaFieldTrigger>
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
                      <ArthanaRadio
                        label={option.label}
                        isSelected={selected}
                        isDisabled={isDisabled}
                        className={optionClassName}
                        onSelectedChange={() => {
                          if (!selected) props.onValueChange(option.value);
                          onOpenChange(false);
                        }}
                      />
                    )}
                  </View>
                );
              })}
            </View>
          </ArthanaGroupedCard>
        </Animated.View>
      </Animated.View>
    </ArthanaFieldLayout>
  );
}
