import React from "react";
import { Text, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { Card } from "heroui-native/card";
import { useThemeColor } from "heroui-native/hooks";
import { ArthanaIcon } from "@/shared/components/icons";

export interface DashboardInsightCardProps {
  title: string;
  message: string;
  className?: string;
}

export function DashboardInsightCard({
  title,
  message,
  className,
}: DashboardInsightCardProps) {
  const accentColor = useThemeColor("accent");

  return (
    <Animated.View
      entering={FadeInDown.duration(300).delay(220)}
      className={className ?? "mx-auto mt-4 w-full max-w-2xl px-5"}
    >
      <Card
        variant="default"
        className="w-full rounded-3xl border border-border bg-surface p-4 md:p-5"
      >
        <Card.Body className="flex-row items-start gap-3">
          <View className="h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-accent-soft">
            <ArthanaIcon name="shieldOutline" size={18} color={accentColor} />
          </View>
          <View className="flex-1 gap-1">
            <Text className="text-[14px] font-bold text-foreground">{title}</Text>
            <Text className="text-[12px] leading-4 text-muted">{message}</Text>
          </View>
        </Card.Body>
      </Card>
    </Animated.View>
  );
}
