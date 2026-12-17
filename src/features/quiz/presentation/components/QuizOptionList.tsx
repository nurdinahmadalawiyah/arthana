import React from "react";
import { Text, View } from "react-native";
import { RadioGroup } from "heroui-native/radio-group";

export interface QuizOptionItem {
  id: string;
  title: string;
  description?: string;
  badge?: string;
}

export interface QuizOptionListProps {
  options: QuizOptionItem[];
  selectedValue: string;
  onValueChange: (value: string) => void;
  itemSurface?: "surface" | "surface-secondary";
}

export function QuizOptionList({
  options,
  selectedValue,
  onValueChange,
  itemSurface = "surface",
}: QuizOptionListProps) {
  const surfaceClass = itemSurface === "surface-secondary" ? "bg-surface-secondary" : "bg-surface";

  return (
    <RadioGroup value={selectedValue} onValueChange={onValueChange} className="w-full gap-2">
      {options.map((option) => {
        const isSelected = selectedValue === option.id;

        return (
          <RadioGroup.Item
            key={option.id}
            value={option.id}
            className={`w-full flex-row items-center gap-4 rounded-3xl border-2 px-5 py-4 ${surfaceClass} ${
              isSelected ? "border-accent" : "border-transparent"
            }`}
          >
            <View
              className={`h-7 w-7 items-center justify-center rounded-full ${
                isSelected ? "bg-accent" : "bg-default"
              }`}
            >
              {isSelected && <View className="h-2.5 w-2.5 rounded-full bg-white" />}
            </View>

            <View className="flex-1 gap-1">
              <View className="flex-row items-center justify-between gap-2">
                <Text className="flex-1 text-[17px] font-bold leading-5.5 text-foreground">
                  {option.title}
                </Text>
                {option.badge && (
                  <Text className="text-[12px] font-semibold leading-4 text-accent">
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
