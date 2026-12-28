import { memo, useId, useState } from "react";
import { View } from "react-native";
import Svg, {
  Circle,
  Defs,
  G,
  LinearGradient,
  Path,
  RadialGradient,
  Rect,
  Stop,
} from "react-native-svg";
import type { DashboardPattern } from "@/core/theme/dashboard-pattern";
import { PERSONA_PALETTES } from "@/core/theme/persona-palettes";
import { useProfilePersona } from "@/shared/hooks/useProfilePersona";
import type { BudgetingPersonaId } from "@/shared/types/budgeting-persona";

const CONTOURS: Record<BudgetingPersonaId, string> = {
  rule_50_30_20: "M270 8 C176 18 182 81 113 107 S63 197 8 242",
  kakeibo:
    "M270 -4 C224 54 168 3 125 50 C100 78 132 102 74 141 C22 176 54 222 136 213 S219 233 264 206",
  zero_based: "M270 15 H178 Q154 15 138 32 L60 116 Q39 139 60 162 L129 231 Q145 247 168 247 H270",
  sinking_fund: "M252 9 C145 9 48 72 48 150 S145 291 252 291",
  fire_mode: "M260 -10 C175 34 207 80 122 118 S83 204 8 235",
};

function ContourLines({ persona }: { persona: BudgetingPersonaId }) {
  // Open curves must continue past the bottom edge. Nest the other shapes off the right edge.
  const parallel = persona === "rule_50_30_20" || persona === "fire_mode";
  return Array.from({ length: 12 }, (_, index) => {
    const scale = parallel ? 1 : 1 - index * 0.075;
    const transform = parallel
      ? `translate(${index * 10} ${index * 9})`
      : `translate(${244 * (1 - scale)} ${137 * (1 - scale)}) scale(${scale})`;
    return (
      <Path
        key={index}
        d={CONTOURS[persona]}
        transform={transform}
        fill="none"
        stroke={PERSONA_PALETTES[persona].onPrimary}
        strokeWidth={1.55 / scale}
        strokeOpacity={Math.min(0.32, 0.08 + index * 0.06)}
      />
    );
  });
}

interface MotifProps {
  color: string;
  compact: boolean;
}

function GeometricPattern({ color, compact }: MotifProps) {
  return (
    <G fill={color}>
      <Circle cx={40} cy={38} r={17} opacity={0.25} />
      <Path d="M40 21 A17 17 0 0 1 40 55 Z" opacity={0.26} />
      <Path d="M65 60 A44 44 0 0 1 109 16 V60 Z" opacity={0.34} />
      <Path d="M82 60 A27 27 0 0 1 109 33 V60 Z" opacity={0.2} />
      <Path
        d="M15 95 L43 67 M15 108 L56 67 M28 108 L56 80 M41 108 L56 93"
        stroke={color}
        strokeWidth={4}
        strokeLinecap="round"
        strokeOpacity={0.28}
      />
      <Path d="M65 67 H109 A44 44 0 0 1 65 111 Z" opacity={0.23} />
      <Circle cx={87} cy={89} r={13} opacity={0.33} />
      {!compact && (
        <>
          {Array.from({ length: 9 }, (_, index) => (
            <Circle
              key={index}
              cx={123 + (index % 3) * 13}
              cy={25 + Math.floor(index / 3) * 13}
              r={3}
              opacity={0.47}
            />
          ))}
          <Path d="M116 111 A44 44 0 0 1 160 67 V86 A25 25 0 0 0 135 111 Z" opacity={0.42} />
        </>
      )}
    </G>
  );
}

function FinancialDoodles({ color, compact }: MotifProps) {
  return (
    <G
      fill="none"
      stroke={color}
      strokeWidth={2.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      opacity={0.48}
    >
      {/* Coin and piggy bank */}
      <G transform="rotate(-14 51 35)">
        <Circle cx={51} cy={35} r={18} />
        <Path d="M39 32 A13 13 0 0 1 52 22 M63 38 A13 13 0 0 1 50 48" strokeWidth={1.6} />
        <Path
          d="M43 40 V29 H47 C52 29 52 35 47 35 H43 M47 35 L50 40 M53 43 V33 M53 35 C54 31 60 32 60 36 C60 40 55 41 53 38"
          strokeWidth={2}
        />
      </G>
      <G transform="rotate(-10 54 94)">
        <Path d="M31 93 C31 81 42 75 55 76 Q62 76 66 79 L75 74 L74 86 Q78 89 79 93 H84 V103 H78 Q76 108 71 110 L70 118 H62 L60 113 Q53 115 47 113 L45 118 H37 L36 109 Q30 103 31 93 Z" />
        <Path d="M31 94 C22 95 22 85 26 86 C30 87 26 94 20 91 M47 83 Q53 81 58 83 M70 93 V94" />
      </G>
      <Path
        d="M85 67 V79 M79 73 H91 M21 54 V62 M17 58 H25 M87 119 V127 M83 123 H91"
        strokeWidth={2}
      />
      {!compact && (
        <>
          <G transform="rotate(12 116 42)">
            <Path d="M91 32 Q91 27 97 26 L127 17 Q131 16 131 21 V30 M92 30 H135 Q140 30 140 35 V41 M140 53 V58 Q140 63 135 63 H97 Q91 63 91 57 V32" />
            <Path d="M142 41 H128 A6 6 0 0 0 128 53 H142 Z M129 47 H130" />
          </G>
          <G transform="rotate(8 121 102)">
            <Path d="M102 99 L114 86 L123 92 L139 75 M128 75 H139 V86" />
            <Path d="M104 110 V117 M115 102 V117 M126 106 V117 M137 94 V117" strokeWidth={5} />
          </G>
          <Path d="M148 12 V20 M144 16 H152" strokeWidth={2} />
        </>
      )}
    </G>
  );
}

// Keep complete illustrations in the space left by the balance, even with large amounts.
export const DashboardHeroMotif = memo(function DashboardHeroMotif({
  pattern,
}: {
  pattern: DashboardPattern;
}) {
  const persona = useProfilePersona();
  const { onPrimary } = PERSONA_PALETTES[persona];
  const [compact, setCompact] = useState(false);
  if (pattern !== "geometric" && pattern !== "doodle") return null;

  const viewWidth = compact ? (pattern === "geometric" ? 114 : 96) : 160;
  return (
    <View
      pointerEvents="none"
      aria-hidden
      className="flex-1 self-stretch"
      onLayout={({ nativeEvent }) => setCompact(nativeEvent.layout.width < 96)}
    >
      <View className="absolute -top-4 -bottom-4 right-0 w-full max-w-[160px]">
        <Svg
          width="100%"
          height="100%"
          viewBox={`0 0 ${viewWidth} 136`}
          preserveAspectRatio="xMaxYMid meet"
        >
          {pattern === "geometric" ? (
            <GeometricPattern color={onPrimary} compact={compact} />
          ) : (
            <FinancialDoodles color={onPrimary} compact={compact} />
          )}
        </Svg>
      </View>
    </View>
  );
});

export const DashboardHeroPattern = memo(function DashboardHeroPattern({
  pattern,
  topInset = 0,
}: {
  pattern: DashboardPattern;
  topInset?: number;
}) {
  const persona = useProfilePersona();
  const { onPrimary, secondary, hover, onPrimaryPill } = PERSONA_PALETTES[persona];
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  if (pattern === "plain" || pattern === "geometric" || pattern === "doodle") return null;

  return (
    <View
      pointerEvents="none"
      aria-hidden
      className="absolute right-0 bottom-0 w-[60%] max-w-[560px] overflow-hidden"
      style={{ top: topInset }}
    >
      <Svg width="100%" height="100%" viewBox="0 0 240 220" preserveAspectRatio="none">
        {pattern === "contour" && <ContourLines persona={persona} />}
        {pattern === "waves" && (
          <>
            <Defs>
              <LinearGradient id={`wave${id}`} x1="0%" y1="0%" x2="100%" y2="0%">
                <Stop offset="0" stopColor={onPrimary} stopOpacity={0} />
                <Stop offset="0.55" stopColor={onPrimary} stopOpacity={0.19} />
                <Stop offset="1" stopColor={onPrimary} stopOpacity={0.37} />
              </LinearGradient>
            </Defs>
            <Path
              d="M0 185 C130 172 134 48 240 34 L240 87 C151 94 137 185 0 226 Z"
              fill={`url(#wave${id})`}
            />
            <Path
              d="M0 226 C137 185 151 94 240 87 V137 C168 142 125 225 38 231 Z"
              fill={onPrimary}
              fillOpacity={0.14}
            />
            <Path d="M38 231 C125 225 168 142 240 137 V231 Z" fill={hover} fillOpacity={0.58} />
          </>
        )}
        {pattern === "mesh" && (
          <>
            <Defs>
              <RadialGradient id={`shade${id}`} cx="87%" cy="77%" r="53%">
                <Stop offset="0" stopColor={onPrimaryPill} stopOpacity={0.86} />
                <Stop offset="1" stopColor={hover} stopOpacity={0} />
              </RadialGradient>
              <RadialGradient id={`glow${id}`} cx="73%" cy="42%" r="42%">
                <Stop offset="0" stopColor={onPrimary} stopOpacity={0.52} />
                <Stop offset="0.48" stopColor={secondary} stopOpacity={0.67} />
                <Stop offset="1" stopColor={secondary} stopOpacity={0} />
              </RadialGradient>
            </Defs>
            <Rect width={240} height={220} fill={`url(#shade${id})`} />
            <Rect width={240} height={220} fill={`url(#glow${id})`} />
          </>
        )}
      </Svg>
    </View>
  );
});
