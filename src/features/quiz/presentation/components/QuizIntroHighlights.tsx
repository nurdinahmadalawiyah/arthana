import React from "react";
import { Text, View } from "react-native";
import { useThemeColor } from "heroui-native/hooks";
import { ArthanaIcon, type ArthanaIconName } from "@/shared/components/icons";

export interface QuizHighlightItem {
  icon: ArthanaIconName;
  text: string;
}

export interface QuizIntroHighlightsProps {
  items: QuizHighlightItem[];
}

export function QuizIntroHighlights({ items }: QuizIntroHighlightsProps) {
  const accentColor = useThemeColor("accent");

  return (
    <View className="mt-6 gap-3.5">
      {items.map((item, index) => (
        <View key={index} className="flex-row items-center gap-3.5">
          <View className="h-9 w-9 items-center justify-center rounded-full border border-border bg-surface">
            <ArthanaIcon name={item.icon} size={17} color={accentColor} />
          </View>
          <Text className="flex-1 text-[14px] font-medium leading-5 text-foreground/90 tablet:text-[15px]">
            {item.text}
          </Text>
        </View>
      ))}
    </View>
  );
}
