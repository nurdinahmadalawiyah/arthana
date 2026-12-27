import React, { useEffect } from "react";
import { Image } from "expo-image";
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import { useProfilePersona } from "@/shared/hooks/useProfilePersona";
import type { BudgetingPersonaId } from "@/shared/types/budgeting-persona";
import { mascotAssets } from "./mascotAssets";

export type ArthanaCatPose = keyof typeof mascotAssets.kakeibo;
export const profilePose = {
  rule_50_30_20: "pose_17_bagi_budget",
  kakeibo: "pose_02_catat_dulu",
  zero_based: "pose_18_rancang_budget",
  sinking_fund: "pose_19_kejar_target",
  fire_mode: "pose_20_siap_berangkat",
} satisfies Record<BudgetingPersonaId, ArthanaCatPose>;

export interface ArthanaCatMascotProps {
  size?: number;
  pose?: ArthanaCatPose;
  personaId?: BudgetingPersonaId;
  motion?: "float" | "static";
}

export function ArthanaCatMascot({
  size = 220,
  pose = "pose_01_halo",
  personaId,
  motion = "float",
}: ArthanaCatMascotProps) {
  const selectedPersona = useProfilePersona();
  const floatY = useSharedValue(0);

  useEffect(() => {
    if (motion === "static") return;
    floatY.set(
      withRepeat(
        withSequence(
          withTiming(-6, { duration: 1800, easing: Easing.inOut(Easing.sin) }),
          withTiming(0, { duration: 1800, easing: Easing.inOut(Easing.sin) })
        ),
        -1,
        false
      )
    );
    return () => cancelAnimation(floatY);
  }, [floatY, motion]);

  const floatingStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: floatY.get() }],
  }));

  const source = mascotAssets[personaId ?? selectedPersona][pose];

  if (motion === "static") {
    return (
      <Image
        aria-hidden
        source={source}
        contentFit="contain"
        style={{ width: size, height: size }}
      />
    );
  }

  return (
    <Animated.View
      aria-hidden
      pointerEvents="none"
      style={[{ width: size, height: size }, floatingStyle]}
    >
      <Image source={source} contentFit="contain" style={{ width: size, height: size }} />
    </Animated.View>
  );
}
