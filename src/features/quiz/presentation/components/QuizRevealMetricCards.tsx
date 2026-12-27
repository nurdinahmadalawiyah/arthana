import { ArthanaCard } from "@/shared/components/ui";
import React from "react";
import { View } from "react-native";

export interface QuizRevealMetricItem {
  id: string;
  value: string;
  label: string;
  highlighted?: boolean;
}

export interface QuizRevealMetricCardsProps {
  metrics: QuizRevealMetricItem[];
}

export function QuizRevealMetricCards({ metrics }: QuizRevealMetricCardsProps) {
  return (
    <View className="w-full flex-row gap-2.5 tablet:gap-4">
      {metrics.map((metric) => (
        <ArthanaCard
          key={metric.id}
          className="flex-1 rounded-2xl border border-border/50 bg-surface px-2 py-4 tablet:px-3 tablet:py-5"
        >
          <ArthanaCard.Body className="items-center justify-center gap-1">
            <ArthanaCard.Title
              numberOfLines={1}
              adjustsFontSizeToFit
              className={`text-center text-[20px] font-extrabold leading-7 tracking-tight tablet:text-[22px] ${
                metric.highlighted ? "text-accent" : "text-foreground"
              }`}
            >
              {metric.value}
            </ArthanaCard.Title>
            <ArthanaCard.Description
              numberOfLines={1}
              className="text-center text-[12px] leading-4 text-muted"
            >
              {metric.label}
            </ArthanaCard.Description>
          </ArthanaCard.Body>
        </ArthanaCard>
      ))}
    </View>
  );
}
