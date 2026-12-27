import { ArthanaIconBox } from "@/shared/components/ui/ArthanaIconBox";
import React from "react";
import { Text, View } from "react-native";
import { type ArthanaIconName } from "@/shared/components/icons";

export interface QuizHighlightItem {
  icon: ArthanaIconName;
  text: string;
}

export interface QuizIntroHighlightsProps {
  items: QuizHighlightItem[];
}

export function QuizIntroHighlights({ items }: QuizIntroHighlightsProps) {
  return (
    <View className="mt-6 gap-3.5">
      {items.map((item, index) => (
        <View key={index} className="flex-row items-center gap-3.5">
          <ArthanaIconBox
            name={item.icon}
            tone="accent"
            boxSize={36}
            size={17}
            className="rounded-full border border-border bg-surface"
          />
          <Text className="flex-1 text-[14px] font-medium leading-5 text-foreground/90 tablet:text-[15px]">
            {item.text}
          </Text>
        </View>
      ))}
    </View>
  );
}
