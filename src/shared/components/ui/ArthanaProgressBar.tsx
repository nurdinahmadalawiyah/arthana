import React from "react";
import { Text, View } from "react-native";
import { ArthanaProgressTrack } from "./ArthanaProgressTrack";

export interface ArthanaProgressBarProps {
  currentStep: number;
  totalSteps: number;
}

export function ArthanaProgressBar({ currentStep, totalSteps }: ArthanaProgressBarProps) {
  return (
    <View className="w-full flex-row items-center gap-3 py-3">
      <ArthanaProgressTrack value={currentStep} max={totalSteps} className="flex-1 bg-surface" />

      <Text className="text-[13px] font-medium text-muted">
        {currentStep}/{totalSteps}
      </Text>
    </View>
  );
}
