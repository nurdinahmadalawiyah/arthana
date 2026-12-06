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
  const { isTablet } = useResponsive();

  return (
    <View className="w-full pt-4 md:my-auto md:flex-row md:items-center md:justify-between md:gap-14 md:pt-0">
      <View className="mb-6 w-full md:mb-0 md:w-[46%] md:max-w-110">
        {isTablet && (
          <View className="relative mb-6 items-center justify-center">
            <View pointerEvents="none" className="absolute h-48 w-48 rounded-full bg-accent-soft" />
            <ArthanaCatMascot pose={mascotPose} size={188} />
          </View>
        )}
        <Text className="mb-3 text-[28px] font-extrabold leading-8.5 tracking-tight text-foreground md:text-center md:text-[34px] md:leading-10">
          {question}
        </Text>
        <Text className="text-[14px] leading-5 text-muted md:text-center md:text-[16px] md:leading-6">
          {subtitle}
        </Text>
      </View>

      <View className="w-full md:flex-1 md:max-w-135">{children}</View>
    </View>
  );
}
