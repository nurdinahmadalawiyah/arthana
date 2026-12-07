import React from "react";
import { Text, View } from "react-native";
import { useThemeColor } from "heroui-native/hooks";
import Svg, { Circle } from "react-native-svg";
import { ArthanaIcon, type ArthanaIconName } from "@/shared/components/icons";
import { ArthanaCatMascot, ArthanaLogo } from "@/shared/components/ui";
import { useResponsive } from "@/shared/hooks/useResponsive";

const STAGE_ICONS = ["documentText", "pieChart", "badge"] as const satisfies ArthanaIconName[];
const RING_RADIUS = 71;
const RING_LENGTH = 2 * Math.PI * RING_RADIUS;

interface QuizProfileLoadingViewProps {
  completedBadgeText: string;
  headline: string;
  subtitle: string;
  stages: readonly [string, string, string];
  progress: number;
}

export function QuizProfileLoadingView({
  completedBadgeText,
  headline,
  subtitle,
  stages,
  progress,
}: QuizProfileLoadingViewProps) {
  const { isTabletLayout } = useResponsive();
  const [accentColor, mutedColor] = useThemeColor(["accent", "muted"]);
  const orbitSize = isTabletLayout ? 208 : 164;
  const activeStage = progress < 45 ? 0 : progress < 85 ? 1 : 2;

  return (
    <View className="w-full max-w-215 grow self-center pt-2">
      <View className="flex-row flex-wrap items-center justify-between gap-x-3 gap-y-2 py-2">
        <ArthanaLogo className="mb-0 text-[22px] leading-7" />
        <View className="flex-row items-center gap-1.5 rounded-full bg-accent-soft px-3 py-1.5">
          <ArthanaIcon name="checkCircle" size={14} color={accentColor} />
          <Text className="text-xs font-semibold text-accent">{completedBadgeText}</Text>
        </View>
      </View>

      <View className="grow justify-center gap-6 py-7 tablet:gap-8">
        <View className="items-center gap-2.5">
          <Text
            accessibilityRole="header"
            className="text-center text-[34px] font-extrabold leading-9.5 tracking-tight text-foreground tablet:text-[44px] tablet:leading-12"
          >
            {headline}
          </Text>
          <Text className="max-w-95 text-center text-sm leading-5 text-muted tablet:text-base tablet:leading-6">
            {subtitle}
          </Text>
        </View>

        <View className="gap-4 tablet:flex-row tablet:items-center tablet:gap-6">
          <View
            accessible
            accessibilityRole="progressbar"
            accessibilityLabel={stages[activeStage]}
            accessibilityValue={{ min: 0, max: 100, now: progress }}
            className="items-center overflow-hidden rounded-[28px] border border-border bg-surface py-4 tablet:flex-1 tablet:py-5"
          >
            <View
              className="items-center justify-center"
              style={{ width: orbitSize, height: orbitSize }}
              aria-hidden
            >
              <View className="absolute h-[79%] w-[79%] rounded-full bg-accent-soft" />
              <View className="absolute h-[67%] w-[67%] rounded-full border border-accent-soft" />
              <View className="absolute inset-0">
                <Svg width={orbitSize} height={orbitSize} viewBox="0 0 164 164" fill="none">
                  <Circle
                    cx={82}
                    cy={82}
                    r={80}
                    stroke={accentColor}
                    strokeOpacity={0.22}
                    strokeDasharray="1 5"
                    strokeLinecap="round"
                  />
                  <Circle
                    cx={82}
                    cy={82}
                    r={RING_RADIUS}
                    stroke={accentColor}
                    strokeOpacity={0.18}
                    strokeWidth={3}
                  />
                  <Circle
                    cx={82}
                    cy={82}
                    r={RING_RADIUS}
                    stroke={accentColor}
                    strokeWidth={3}
                    strokeLinecap="round"
                    strokeDasharray={RING_LENGTH}
                    strokeDashoffset={RING_LENGTH * (1 - progress / 100)}
                    strokeOpacity={progress > 0 ? 1 : 0}
                    rotation={-90}
                    origin="82, 82"
                  />
                </Svg>
              </View>
              <ArthanaCatMascot
                personaId="kakeibo"
                pose="pose_11_tunggu_sebentar"
                size={orbitSize * 0.66}
              />
            </View>
            <Text
              aria-hidden
              className="mt-2 text-[27px] font-extrabold leading-8 text-accent"
              style={{ fontVariant: ["tabular-nums"] }}
            >
              {progress}%
            </Text>
          </View>

          <View className="gap-2 tablet:flex-1">
            {stages.map((label, index) => {
              const isActive = index === activeStage;
              const isDone = index < activeStage || progress === 100;

              return (
                <View
                  key={index}
                  className={`min-h-12 flex-row items-center gap-3 rounded-2xl border px-3 py-2 ${
                    isActive ? "border-accent/30 bg-accent-soft" : "border-transparent"
                  }`}
                >
                  <View
                    aria-hidden
                    className={`h-8 w-8 items-center justify-center rounded-full ${
                      isActive || isDone ? "bg-accent/12" : "bg-surface"
                    }`}
                  >
                    <ArthanaIcon
                      name={isDone ? "checkCircle" : STAGE_ICONS[index]}
                      size={16}
                      color={isActive || isDone ? accentColor : mutedColor}
                    />
                  </View>
                  <Text
                    accessibilityLiveRegion={isActive ? "polite" : "none"}
                    className={`flex-1 text-sm leading-5 ${
                      isActive ? "font-semibold text-foreground" : "font-medium text-muted"
                    }`}
                  >
                    {label}
                  </Text>
                  {isActive && !isDone && (
                    <View aria-hidden className="h-1.5 w-1.5 rounded-full bg-accent" />
                  )}
                </View>
              );
            })}
          </View>
        </View>
      </View>
    </View>
  );
}
