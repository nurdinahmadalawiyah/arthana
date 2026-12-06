import React, { useId } from "react";
import { View } from "react-native";
import Svg, { Circle, Defs, LinearGradient, Path, Rect, Stop } from "react-native-svg";
import type { BudgetingPersonaId } from "../../domain/quizConfig";
import { PERSONA_REVEAL_CONFIG } from "../../domain/quizRevealConfig";

const PAPER_LAYERS = {
  rule_50_30_20: [
    "M15 21 48 12 48 78 15 87Z",
    "M51 27 71 21 71 80 51 86Z",
    "M74 36 87 32 87 79 74 83Z",
  ],
  kakeibo: [
    "M8 24C31 7 54 13 92 23V49C60 37 33 31 8 51Z",
    "M8 56C34 34 62 43 92 54V71C63 59 31 57 8 76Z",
    "M8 80C31 63 61 64 92 76V88H8Z",
  ],
  zero_based: [
    "M15 15H61V38H41V61H15Z",
    "M65 15H85V65H61V51H45V42H65Z",
    "M15 65H45V55H57V69H85V85H15Z",
  ],
  sinking_fund: ["M14 53H43V88H14Z", "M35 40H64V88H35Z", "M56 26H85V88H56Z"],
  fire_mode: [
    "M10 49C41 50 47 16 90 12V35C55 36 43 69 10 73Z",
    "M10 75C48 70 61 39 90 39V60C67 61 55 86 10 88Z",
    "M31 90C61 85 73 66 90 64V90Z",
  ],
} satisfies Record<BudgetingPersonaId, readonly [string, string, string]>;

export interface QuizPersonaBadgeProps {
  personaId: BudgetingPersonaId;
  size?: number;
}

export function QuizPersonaBadge({ personaId, size = 156 }: QuizPersonaBadgeProps) {
  const { palette } = PERSONA_REVEAL_CONFIG[personaId];
  const gradientId = "paper-" + useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const paperColors = [palette.hover, palette.primary, palette.secondary];

  return (
    <View
      aria-hidden
      className="shrink-0 overflow-hidden border bg-surface"
      style={{
        width: size,
        height: size,
        borderRadius: Math.round(size * 0.24),
        borderColor: palette.ringStroke,
      }}
    >
      <Svg width="100%" height="100%" viewBox="0 0 100 100">
        <Defs>
          <LinearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
            <Stop offset="0%" stopColor={palette.secondary} stopOpacity={0.24} />
            <Stop offset="100%" stopColor={palette.primary} stopOpacity={0.08} />
          </LinearGradient>
        </Defs>
        <Rect width={100} height={100} fill={`url(#${gradientId})`} />
        {personaId === "fire_mode" && <Circle cx={27} cy={27} r={11} fill={palette.secondary} />}
        {PAPER_LAYERS[personaId].map((path, index) => (
          <React.Fragment key={path}>
            <Path d={path} fill="#000" opacity={0.25} transform="translate(1 3)" />
            <Path d={path} fill={paperColors[index]} />
          </React.Fragment>
        ))}
      </Svg>
    </View>
  );
}
