import React from "react";
import { Text, View } from "react-native";
import { ArthanaCatMascot, type ArthanaCatPose } from "@/shared/components/ui";
import { useResponsive } from "@/shared/hooks/useResponsive";

export interface QuizSplitLayoutProps {
  question: string;
  subtitle: string;
  mascotPose: ArthanaCatPose;
  children: React.ReactNode;
}

export function QuizSplitLayout({
  question,
  subtitle,
  mascotPose,
  children,
}: QuizSplitLayoutProps) {
  const { isTabletLayout } = useResponsive();

  return (
    <View className="w-full pt-4 tablet:my-auto tablet:flex-row tablet:items-center tablet:justify-between tablet:gap-14 tablet:pt-0">
      <View className="mb-6 w-full tablet:mb-0 tablet:w-[46%] tablet:max-w-110">
        {isTabletLayout && (
          <View className="relative mb-6 items-center justify-center">
            <View pointerEvents="none" className="absolute h-48 w-48 rounded-full bg-accent-soft" />
            <ArthanaCatMascot pose={mascotPose} size={188} />
          </View>
        )}
        <Text className="mb-3 text-[28px] font-extrabold leading-8.5 tracking-tight text-foreground tablet:text-center tablet:text-[34px] tablet:leading-10">
          {question}
        </Text>
        <Text className="text-[14px] leading-5 text-muted tablet:text-center tablet:text-[16px] tablet:leading-6">
          {subtitle}
        </Text>
      </View>

      <View className="w-full tablet:flex-1 tablet:max-w-135">{children}</View>
    </View>
  );
}
