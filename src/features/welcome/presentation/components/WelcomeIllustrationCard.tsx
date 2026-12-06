import React, { useState } from "react";
import { Pressable, Text, View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from "react-native-reanimated";
import { useThemeColor } from "heroui-native/hooks";
import { ArthanaIcon } from "@/shared/components/icons";
import { Surface } from "heroui-native/surface";
import { useTranslation } from "react-i18next";
import Svg, { Circle } from "react-native-svg";
import { ArthanaCatMascot } from "@/shared/components/ui";

export interface WelcomeIllustrationCardProps {
  fullBleed?: boolean;
  frameless?: boolean;
}

export function WelcomeIllustrationCard({
  fullBleed = false,
  frameless = false,
}: WelcomeIllustrationCardProps) {
  const { t } = useTranslation();
  const [accentColor, borderColor] = useThemeColor(["accent", "border"]);
  const [tipIndex, setTipIndex] = useState(0);
  const bounceScale = useSharedValue(1);

  const tips = t("welcome.mascot_tips", { returnObjects: true }) as string[];
  const activeTip = Array.isArray(tips) && tips.length > 0 ? tips[tipIndex % tips.length] : "";

  const handleMascotPress = () => {
    if (Array.isArray(tips) && tips.length > 1) {
      setTipIndex((prev) => (prev + 1) % tips.length);
    }
    bounceScale.set(0.93);
    bounceScale.set(
      withSpring(1, {
        damping: 12,
        stiffness: 260,
      })
    );
  };

  const bounceStyle = useAnimatedStyle(() => ({
    transform: [{ scale: bounceScale.get() }],
  }));

  if (frameless) {
    return (
      <View className="relative items-center justify-center py-2">
        {/* Soft accent halo behind floating mascot */}
        <View pointerEvents="none" className="absolute h-48 w-48 rounded-full bg-accent-soft" />

        <View className="items-center gap-2">
          <Surface className="flex-row items-center gap-2 rounded-full border border-border bg-surface px-3.5 py-2 shadow-sm">
            <ArthanaIcon name="chat" size={13} color={accentColor} />
            <Text className="text-[12px] font-semibold text-foreground">{activeTip}</Text>
          </Surface>

          <Pressable
            onPress={handleMascotPress}
            accessibilityRole="button"
            accessibilityLabel="Artha finance cat mascot"
          >
            <Animated.View style={bounceStyle}>
              <ArthanaCatMascot personaId="kakeibo" pose="pose_01_halo" size={188} />
            </Animated.View>
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <View
      className={`relative items-center justify-center overflow-hidden border border-border bg-surface ${
        fullBleed ? "h-full w-full flex-1 rounded-4xl p-8" : "h-85 w-75 rounded-[28px] p-5"
      }`}
    >
      {/* Subtle architectural rings */}
      <View
        pointerEvents="none"
        className="absolute inset-0 items-center justify-center opacity-45"
      >
        <Svg width={fullBleed ? 500 : 300} height={fullBleed ? 500 : 300} viewBox="0 0 400 400">
          <Circle cx={200} cy={200} r={130} stroke={borderColor} strokeWidth={1} fill="none" />
          <Circle
            cx={200}
            cy={200}
            r={182}
            stroke={borderColor}
            strokeWidth={1}
            strokeDasharray="4 6"
            fill="none"
          />
        </Svg>
      </View>

      {/* Soft ambient accent glow */}
      <View
        pointerEvents="none"
        className={`absolute rounded-full bg-accent-soft ${
          fullBleed ? "-bottom-28 -right-24 h-80 w-80" : "-bottom-16 -right-16 h-48 w-48"
        }`}
      />
      {fullBleed && (
        <View
          pointerEvents="none"
          className="absolute -left-24 -top-24 h-64 w-64 rounded-full bg-accent-soft/60"
        />
      )}

      {/* Single-pose Cat Mascot Showcase */}
      <View className="items-center gap-4">
        <Surface className="flex-row items-center gap-2 rounded-full border border-border bg-background px-4 py-2.5 shadow-sm">
          <ArthanaIcon name="chat" size={14} color={accentColor} />
          <Text className="text-[13px] font-semibold text-foreground">{activeTip}</Text>
        </Surface>

        <Pressable
          onPress={handleMascotPress}
          accessibilityRole="button"
          accessibilityLabel="Artha finance cat mascot"
        >
          <Animated.View style={bounceStyle}>
            <ArthanaCatMascot
              personaId="kakeibo"
              pose="pose_01_halo"
              size={fullBleed ? 330 : 220}
            />
          </Animated.View>
        </Pressable>
      </View>
    </View>
  );
}
