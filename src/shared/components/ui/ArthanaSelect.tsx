import { Pressable, Text, View } from "react-native";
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
  const selection = props.multiple ? props.value : props.value === null ? [] : [props.value];
  const selectedLabel = selection
    .map((value) => options.find((option) => option.value === value)?.label)
    .filter(Boolean)
    .join(", ");
  const displayValue = selectedLabel || placeholder;

  return (
    <View className="gap-2">
      <Label isRequired={isRequired}>{label}</Label>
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
        <ArthanaIcon name="chevronDown" size={19} color={foreground} />
      </Pressable>
      {isOpen && (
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
      )}
    </View>
  );
}
