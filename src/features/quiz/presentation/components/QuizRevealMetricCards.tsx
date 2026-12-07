import React from "react";
import { View } from "react-native";
import { Card } from "heroui-native/card";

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
        <Card
          key={metric.id}
          variant="default"
          className="flex-1 rounded-2xl border border-border/50 bg-surface px-2 py-4 tablet:px-3 tablet:py-5"
        >
          <Card.Body className="items-center justify-center gap-1">
            <Card.Title
              numberOfLines={1}
              adjustsFontSizeToFit
              className={`text-center text-[20px] font-extrabold leading-7 tracking-tight tablet:text-[22px] ${
                metric.highlighted ? "text-accent" : "text-foreground"
              }`}
            >
              {metric.value}
            </Card.Title>
            <Card.Description
              numberOfLines={1}
              className="text-center text-[12px] leading-4 text-muted"
            >
              {metric.label}
            </Card.Description>
          </Card.Body>
        </Card>
      ))}
    </View>
  );
}
