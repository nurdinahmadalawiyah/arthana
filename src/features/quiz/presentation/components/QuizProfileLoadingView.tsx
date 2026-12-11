import React from "react";
import { ActivityIndicator, View } from "react-native";
import { Image } from "expo-image";
import { useThemeColor } from "heroui-native/hooks";
import { ArthanaHeadline, ArthanaSubtitle } from "@/shared/components/ui";
import { mascotAssets } from "@/shared/components/ui/mascotAssets";
import { useResponsive } from "@/shared/hooks/useResponsive";

interface QuizProfileLoadingViewProps {
  headline: string;
  subtitle: string;
}

export function QuizProfileLoadingView({ headline, subtitle }: QuizProfileLoadingViewProps) {
  const { isTabletLayout } = useResponsive();
  const accentColor = useThemeColor("accent");
  const mascotSize = isTabletLayout ? 208 : 176;

  return (
    <View className="w-full max-w-96 grow items-center justify-center gap-6 self-center py-8">
      <Image
        aria-hidden
        source={mascotAssets.kakeibo.pose_11_tunggu_sebentar}
        contentFit="contain"
        style={{ width: mascotSize, height: mascotSize }}
      />

      <View className="w-full items-center gap-2">
        <ArthanaHeadline
          accessibilityRole="header"
          className="mb-0 text-center text-[30px] leading-9 tablet:text-[36px] tablet:leading-11"
        >
          {headline}
        </ArthanaHeadline>
        <View
          accessible
          accessibilityRole="progressbar"
          accessibilityLabel={subtitle}
          accessibilityState={{ busy: true }}
          className="w-full items-center gap-5"
        >
          <ArthanaSubtitle className="pr-0 text-center">{subtitle}</ArthanaSubtitle>
          <ActivityIndicator aria-hidden color={accentColor} />
        </View>
      </View>
    </View>
  );
}
