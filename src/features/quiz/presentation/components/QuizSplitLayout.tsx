import { ArthanaSplitLayout } from "@/shared/components/layout/ArthanaSplitLayout";
import { ArthanaMascotHalo } from "@/shared/components/ui/ArthanaMascotHalo";
import React from "react";
import { Text } from "react-native";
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
    <ArthanaSplitLayout
      variant="responsive"
      className="pt-4 tablet:my-auto tablet:justify-between tablet:pt-0"
    >
      <ArthanaSplitLayout.Primary className="mb-6 w-full tablet:mb-0 tablet:w-[46%] tablet:max-w-110">
        {isTabletLayout && (
          <ArthanaMascotHalo className="relative mb-6 items-center justify-center">
            <ArthanaCatMascot pose={mascotPose} size={188} />
          </ArthanaMascotHalo>
        )}
        <Text className="mb-3 text-[28px] font-extrabold leading-8.5 tracking-tight text-foreground tablet:text-center tablet:text-[34px] tablet:leading-10">
          {question}
        </Text>
        <Text className="text-[14px] leading-5 text-muted tablet:text-center tablet:text-[16px] tablet:leading-6">
          {subtitle}
        </Text>
      </ArthanaSplitLayout.Primary>

      <ArthanaSplitLayout.Secondary className="w-full tablet:flex-1 tablet:max-w-135">
        {children}
      </ArthanaSplitLayout.Secondary>
    </ArthanaSplitLayout>
  );
}
