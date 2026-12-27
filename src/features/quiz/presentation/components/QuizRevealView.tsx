import { ArthanaChip } from "@/shared/components/ui";
import React from "react";
import { Text, View } from "react-native";
import Animated, { FadeIn, FadeInDown, ZoomIn } from "react-native-reanimated";
import { useResponsive } from "@/shared/hooks/useResponsive";
import type { BudgetingPersonaId } from "@/shared/types/budgeting-persona";
import { ArthanaCatMascot, profilePose } from "@/shared/components/ui/ArthanaCatMascot";
import { QuizRevealMetricCards, type QuizRevealMetricItem } from "./QuizRevealMetricCards";

export interface QuizRevealViewProps {
  personaId: BudgetingPersonaId;
  chipLabel: string;
  personaName: string;
  subtitle: string;
  metrics: QuizRevealMetricItem[];
}

export function QuizRevealView({
  personaId,
  chipLabel,
  personaName,
  subtitle,
  metrics,
}: QuizRevealViewProps) {
  const { isTabletLayout } = useResponsive();

  const chipElement = (
    <Animated.View entering={FadeIn.duration(260).delay(60)}>
      <ArthanaChip
        variant="soft"
        size="sm"
        color="accent"
        animation="disable-all"
        className="self-center rounded-full px-3 py-1 tablet:self-start"
      >
        <ArthanaChip.Label className="text-[12px] font-semibold leading-4">
          {chipLabel}
        </ArthanaChip.Label>
      </ArthanaChip>
    </Animated.View>
  );

  if (isTabletLayout) {
    return (
      <View className="flex-1 flex-row items-center justify-center gap-16">
        <Animated.View
          entering={ZoomIn.duration(360).delay(100)}
          className="items-center justify-center"
        >
          <ArthanaCatMascot pose={profilePose[personaId]} personaId={personaId} size={260} />
        </Animated.View>

        <View className="max-w-145 flex-1 items-start">
          <View className="mb-3">{chipElement}</View>

          <Animated.View entering={FadeInDown.duration(320).delay(140)}>
            <Text className="mb-2 text-[32px] font-extrabold leading-10 tracking-tight text-foreground">
              {personaName}
            </Text>

            <Text className="mb-8 text-[15px] leading-6 text-muted">{subtitle}</Text>
          </Animated.View>

          <Animated.View entering={FadeInDown.duration(340).delay(220)} className="w-full">
            <QuizRevealMetricCards metrics={metrics} />
          </Animated.View>
        </View>
      </View>
    );
  }

  return (
    <View className="flex-1 items-center justify-center gap-6 py-4">
      {chipElement}

      <Animated.View entering={ZoomIn.duration(360).delay(100)}>
        <ArthanaCatMascot pose={profilePose[personaId]} personaId={personaId} size={156} />
      </Animated.View>

      <Animated.View
        entering={FadeInDown.duration(320).delay(160)}
        className="w-full items-center gap-2"
      >
        <Text className="text-center text-[26px] font-extrabold leading-8 tracking-tight text-foreground">
          {personaName}
        </Text>
        <Text className="max-w-80 text-center text-[14px] leading-5.5 text-muted">{subtitle}</Text>
      </Animated.View>

      <Animated.View entering={FadeInDown.duration(340).delay(240)} className="w-full">
        <QuizRevealMetricCards metrics={metrics} />
      </Animated.View>
    </View>
  );
}
