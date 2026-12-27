import React from "react";
import { Text, View } from "react-native";
import { RadioGroup } from "heroui-native/radio-group";

export interface ArthanaOptionItem {
  id: string;
  title: string;
  description?: string;
  badge?: string;
}

export interface ArthanaOptionListProps {
  options: readonly ArthanaOptionItem[];
  selectedValue: string;
  onValueChange: (value: string) => void;
  itemSurface?: "surface" | "surface-secondary";
}

export function ArthanaOptionList({
  options,
  selectedValue,
  onValueChange,
  itemSurface = "surface",
}: ArthanaOptionListProps) {
  const surfaceClass = itemSurface === "surface-secondary" ? "bg-surface-secondary" : "bg-surface";

  return (
    <RadioGroup value={selectedValue} onValueChange={onValueChange} className="w-full gap-2.5">
      {options.map((option) => {
        const isSelected = selectedValue === option.id;

        return (
          <RadioGroup.Item
            key={option.id}
            value={option.id}
            className={`w-full flex-row items-center gap-3 rounded-3xl border-2 px-4 py-3.5 ${surfaceClass} ${
              isSelected ? "border-accent" : "border-transparent"
            }`}
          >
            <View
              className={`h-6 w-6 items-center justify-center rounded-full border-2 ${
                isSelected ? "border-accent bg-accent" : "border-muted"
              }`}
            >
              {isSelected && <View className="h-2.5 w-2.5 rounded-full bg-accent-foreground" />}
            </View>

            <View className="flex-1 gap-1">
              <View className="flex-row flex-wrap items-center gap-x-2 gap-y-1">
                <Text className="shrink text-[17px] font-bold leading-5.5 text-foreground">
                  {option.title}
                </Text>
                {option.badge && (
                  <Text className="shrink text-[12px] font-semibold leading-4 text-accent">
                    {option.badge}
                  </Text>
                )}
              </View>
              {option.description ? (
                <Text className="text-[14px] leading-5 text-muted">{option.description}</Text>
              ) : null}
            </View>
          </RadioGroup.Item>
        );
      })}
    </RadioGroup>
  );
}
