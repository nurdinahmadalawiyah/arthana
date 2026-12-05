import React from "react";
import { View } from "react-native";
import Svg, {
  Circle,
  Defs,
  Ellipse,
  G,
  Line,
  LinearGradient,
  Path,
  Polygon,
  Rect,
  Stop,
} from "react-native-svg";
import type { BudgetingPersonaId } from "../../domain/quizConfig";
import { PERSONA_REVEAL_CONFIG } from "../../domain/quizRevealConfig";

export interface QuizPersonaBadgeProps {
  personaId: BudgetingPersonaId;
  size?: number;
}

export function QuizPersonaBadge({ personaId, size = 156 }: QuizPersonaBadgeProps) {
  const { palette } = PERSONA_REVEAL_CONFIG[personaId];

  return (
    <View
      style={{ width: size, height: size }}
      className="items-center justify-center"
      accessibilityRole="image"
    >
      <Svg width={size} height={size} viewBox="0 0 160 160" fill="none">
        <Defs>
          <LinearGradient
            id={`badge-bg-${personaId}`}
            x1="80"
            y1="12"
            x2="80"
            y2="148"
            gradientUnits="userSpaceOnUse"
          >
            <Stop offset="0%" stopColor={palette.primary} stopOpacity="0.2" />
            <Stop offset="100%" stopColor={palette.primary} stopOpacity="0.04" />
          </LinearGradient>
        </Defs>

        {personaId === "rule_50_30_20" && (
          <G>
            <Path
              d="M80 12 L134 36 V84 C134 114 110 136 80 148 C50 136 26 114 26 84 V36 L80 12 Z"
              fill={`url(#badge-bg-${personaId})`}
              stroke={palette.primary}
              strokeWidth={2}
            />
            <Path
              d="M80 20 L126 40 V83 C126 108 106 127 80 138 C54 127 34 108 34 83 V40 L80 20 Z"
              stroke={palette.ringStroke}
              strokeWidth={1}
            />
            <Path
              d="M48 104 A36 36 0 0 0 112 104"
              stroke={palette.ringStroke}
              strokeWidth={1.2}
              strokeDasharray="3 4"
            />
            <Circle cx={80} cy={12} r={3.2} fill={palette.primary} />
            <Circle cx={134} cy={36} r={2.8} fill={palette.primary} />
            <Circle cx={26} cy={36} r={2.8} fill={palette.primary} />
            <Circle cx={134} cy={84} r={2.8} fill={palette.primary} />
            <Circle cx={26} cy={84} r={2.8} fill={palette.primary} />

            {/* Scales */}
            <Rect x={46} y={55} width={68} height={4.5} rx={2.25} fill={palette.primary} />
            <Rect x={77.5} y={56} width={5} height={48} rx={2.5} fill={palette.secondary} />
            <Path d="M68 106 L80 95 L92 106 Z" fill={palette.primary} />
            <Rect x={63} y={104} width={34} height={5} rx={2.5} fill={palette.primary} />
            <Polygon points="80,50 86,57 80,64 74,57" fill="#FFFFFF" />
            <Line x1={48} y1={59} x2={48} y2={74} stroke={palette.secondary} strokeWidth={2} />
            <Line x1={112} y1={59} x2={112} y2={74} stroke={palette.secondary} strokeWidth={2} />
            <Path
              d="M36 74 Q48 82 60 74"
              stroke={palette.secondary}
              strokeWidth={2.5}
              strokeLinecap="round"
            />
            <Path
              d="M100 74 Q112 82 124 74"
              stroke={palette.secondary}
              strokeWidth={2.5}
              strokeLinecap="round"
            />
          </G>
        )}

        {personaId === "kakeibo" && (
          <G>
            <Polygon
              points="80,12 138,46 138,114 80,148 22,114 22,46"
              fill={`url(#badge-bg-${personaId})`}
              stroke={palette.primary}
              strokeWidth={2}
            />
            <Polygon
              points="80,22 129,51 129,109 80,138 31,109 31,51"
              stroke={palette.ringStroke}
              strokeWidth={1}
            />
            <Circle cx={80} cy={12} r={3.2} fill={palette.primary} />
            <Circle cx={138} cy={46} r={2.8} fill={palette.primary} />
            <Circle cx={138} cy={114} r={2.8} fill={palette.primary} />
            <Circle cx={80} cy={148} r={3.2} fill={palette.primary} />
            <Circle cx={22} cy={114} r={2.8} fill={palette.primary} />
            <Circle cx={22} cy={46} r={2.8} fill={palette.primary} />

            {/* Zen circle + lotus flower */}
            <Circle cx={80} cy={80} r={30} stroke={palette.ringStroke} strokeWidth={2} />
            <Path
              d="M80 50 A30 30 0 1 1 56 98"
              stroke={palette.primary}
              strokeWidth={3}
              strokeLinecap="round"
            />
            <G transform="translate(80, 80)">
              {[0, 72, 144, 216, 288].map((angle) => (
                <Ellipse
                  key={angle}
                  cx={0}
                  cy={-11}
                  rx={4.5}
                  ry={9}
                  fill={palette.secondary}
                  transform={`rotate(${angle})`}
                />
              ))}
              <Circle cx={0} cy={0} r={4} fill="#FFFFFF" />
            </G>
          </G>
        )}

        {personaId === "zero_based" && (
          <G>
            <Polygon
              points="80,12 148,80 80,148 12,80"
              fill={`url(#badge-bg-${personaId})`}
              stroke={palette.primary}
              strokeWidth={2}
            />
            <Polygon
              points="80,22 138,80 80,138 22,80"
              stroke={palette.ringStroke}
              strokeWidth={1}
            />
            <Circle cx={80} cy={12} r={3.2} fill={palette.primary} />
            <Circle cx={148} cy={80} r={3.2} fill={palette.primary} />
            <Circle cx={80} cy={148} r={3.2} fill={palette.primary} />
            <Circle cx={12} cy={80} r={3.2} fill={palette.primary} />

            {/* Classical temple / architect columns */}
            <Polygon points="80,44 118,62 42,62" fill={palette.primary} fillOpacity="0.45" />
            <Rect x={46} y={62} width={68} height={5} rx={2} fill={palette.primary} />
            <Rect x={53} y={69} width={6.5} height={26} rx={2} fill={palette.secondary} />
            <Rect x={69} y={69} width={6.5} height={26} rx={2} fill={palette.secondary} />
            <Rect x={85} y={69} width={6.5} height={26} rx={2} fill={palette.secondary} />
            <Rect x={101} y={69} width={6.5} height={26} rx={2} fill={palette.secondary} />
            <Rect x={44} y={96} width={72} height={6} rx={2} fill={palette.primary} />
            <Rect x={38} y={103} width={84} height={6} rx={2.5} fill="#B45309" />
          </G>
        )}

        {personaId === "sinking_fund" && (
          <G>
            <Polygon
              points="54,14 106,14 146,54 146,106 106,146 54,146 14,106 14,54"
              fill={`url(#badge-bg-${personaId})`}
              stroke={palette.primary}
              strokeWidth={2}
            />
            <Polygon
              points="58,22 102,22 138,58 138,102 102,138 58,138 22,102 22,58"
              stroke={palette.ringStroke}
              strokeWidth={1}
            />
            {[
              [54, 14],
              [106, 14],
              [146, 54],
              [146, 106],
              [106, 146],
              [54, 146],
              [14, 106],
              [14, 54],
            ].map(([cx, cy], index) => (
              <Circle key={index} cx={cx} cy={cy} r={2.6} fill={palette.primary} />
            ))}

            {/* Bullseye target + arrow */}
            <Circle cx={80} cy={80} r={34} stroke={palette.ringStroke} strokeWidth={2} />
            <Circle cx={80} cy={80} r={24} stroke={palette.primary} strokeWidth={2.5} />
            <Circle
              cx={80}
              cy={80}
              r={14}
              fill={palette.softFill}
              stroke={palette.secondary}
              strokeWidth={2.5}
            />
            <Circle cx={80} cy={80} r={5} fill="#FFFFFF" />
            <Line
              x1={122}
              y1={38}
              x2={85}
              y2={75}
              stroke="#FFFFFF"
              strokeWidth={3}
              strokeLinecap="round"
            />
            <Polygon points="81,79 94,75 85,66" fill="#FFFFFF" />
            <Line
              x1={117}
              y1={43}
              x2={126}
              y2={46}
              stroke={palette.secondary}
              strokeWidth={2}
              strokeLinecap="round"
            />
            <Line
              x1={117}
              y1={43}
              x2={114}
              y2={34}
              stroke={palette.secondary}
              strokeWidth={2}
              strokeLinecap="round"
            />
          </G>
        )}

        {personaId === "fire_mode" && (
          <G>
            <Circle
              cx={80}
              cy={80}
              r={66}
              fill={`url(#badge-bg-${personaId})`}
              stroke={palette.primary}
              strokeWidth={2}
            />
            <Circle cx={80} cy={80} r={58} stroke={palette.ringStroke} strokeWidth={1} />
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
              const rad = (deg * Math.PI) / 180;
              const cx = 80 + 66 * Math.cos(rad);
              const cy = 80 + 66 * Math.sin(rad);
              return <Circle key={deg} cx={cx} cy={cy} r={2.6} fill={palette.primary} />;
            })}

            {/* Layered flame */}
            <Path
              d="M80 36 C96 54 106 70 106 86 C106 102 94 114 80 120 C66 114 54 102 54 86 C54 74 60 62 67 53 C68 61 72 64 74 64 C72 52 75 43 80 36 Z"
              fill={palette.primary}
            />
            <Path
              d="M80 56 C90 68 96 78 96 89 C96 100 89 108 80 112 C71 108 64 100 64 89 C64 80 68 72 73 66 C74 71 76 74 78 74 C76 66 78 60 80 56 Z"
              fill={palette.secondary}
            />
            <Path
              d="M80 73 C86 81 89 87 89 93 C89 99 85 104 80 106 C75 104 71 99 71 93 C71 87 74 81 80 73 Z"
              fill="#FFFFFF"
            />
          </G>
        )}
      </Svg>
    </View>
  );
}
