import React, { useEffect } from "react";
import { View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import { useThemeColor } from "heroui-native/hooks";
import Svg, {
  Circle,
  ClipPath,
  Defs,
  Ellipse,
  G,
  Line,
  LinearGradient,
  Path,
  Rect,
  Stop,
} from "react-native-svg";

export type ArthanaCatPose = "coin" | "thinking" | "celebrating" | "shield";

export interface ArthanaCatMascotProps {
  size?: number;
  pose?: ArthanaCatPose;
}

export function ArthanaCatMascot({ size = 220, pose = "coin" }: ArthanaCatMascotProps) {
  const [accentColor, accentForeground, warningColor] = useThemeColor([
    "accent",
    "accent-foreground",
    "warning",
  ]);

  const floatY = useSharedValue(0);

  useEffect(() => {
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
  }, [floatY]);

  const floatingStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: floatY.get() }],
  }));

  const isCelebrating = pose === "celebrating";
  const isThinking = pose === "thinking";
  const isShield = pose === "shield";
  const isCoin = pose === "coin";

  return (
    <View style={{ width: size, height: size }} className="items-center justify-center">
      <Animated.View style={floatingStyle}>
        <Svg width={size} height={size} viewBox="0 0 240 240" fill="none">
          <Defs>
            <LinearGradient
              id="catBodyGrad"
              x1="120"
              y1="54"
              x2="120"
              y2="210"
              gradientUnits="userSpaceOnUse"
            >
              <Stop offset="0%" stopColor="#FFFDF9" />
              <Stop offset="100%" stopColor="#F3ECE3" />
            </LinearGradient>
            <LinearGradient
              id="goldCoinGrad"
              x1="184"
              y1="54"
              x2="214"
              y2="94"
              gradientUnits="userSpaceOnUse"
            >
              <Stop offset="0%" stopColor="#FDE68A" />
              <Stop offset="50%" stopColor="#F5A524" />
              <Stop offset="100%" stopColor="#D97706" />
            </LinearGradient>
            <ClipPath id="catHeadClip">
              <Ellipse cx={116} cy={98} rx={54} ry={46} />
            </ClipPath>
            <ClipPath id="catBodyClip">
              <Path d="M68 188 C68 148 86 126 116 126 C146 126 164 148 164 188 C164 203 152 210 136 210 H96 C80 210 68 203 68 188 Z" />
            </ClipPath>
          </Defs>

          {/* Ground shadow */}
          <Ellipse cx={116} cy={214} rx={58} ry={9} fill="#000000" fillOpacity="0.16" />

          {/* Curved pale-orange tabby tail with soft rings */}
          <Path
            d={
              isCelebrating
                ? "M158 190 C192 184 204 156 196 132 C192 122 183 122 181 130"
                : "M158 192 C188 190 198 166 190 146 C186 136 177 136 175 144"
            }
            stroke="#F4A261"
            strokeWidth={14}
            strokeLinecap="round"
            fill="none"
          />
          <Path
            d={
              isCelebrating
                ? "M195 135 C193 126 186 124 182 129"
                : "M188 148 C186 140 179 138 176 143"
            }
            stroke="#FFFDF9"
            strokeWidth={10}
            strokeLinecap="round"
            fill="none"
          />

          {/* Mostly white body */}
          <Path
            d="M68 188 C68 148 86 126 116 126 C146 126 164 148 164 188 C164 203 152 210 136 210 H96 C80 210 68 203 68 188 Z"
            fill="url(#catBodyGrad)"
          />

          {/* Soft pale-orange side/hip patch */}
          <G clipPath="url(#catBodyClip)">
            <Ellipse cx={155} cy={176} rx={22} ry={26} fill="#F4A261" fillOpacity="0.85" />
          </G>

          {/* Left ear (soft orange) */}
          <Path d="M68 92 L58 46 C57 41 62 37 67 40 L102 62 Z" fill="#F4A261" />
          <Path d="M71 84 L65 53 L92 68 Z" fill="#FCD5CE" />

          {/* Right ear (soft orange) */}
          <Path d="M164 92 L174 46 C175 41 170 37 165 40 L130 62 Z" fill="#F4A261" />
          <Path d="M161 84 L167 53 L140 68 Z" fill="#FCD5CE" />

          {/* Mostly white head */}
          <Ellipse cx={116} cy={98} rx={54} ry={46} fill="url(#catBodyGrad)" />

          {/* Pale-orange cap patches on forehead/temples with white center blaze */}
          <G clipPath="url(#catHeadClip)">
            <Path d="M56 50 H108 C108 72 95 90 62 96 Z" fill="#F4A261" />
            <Path d="M176 50 H124 C124 72 137 90 170 96 Z" fill="#F4A261" />
            {/* Subtle pale-orange tabby stripes inside the cap */}
            <Rect
              x={84}
              y={58}
              width={5}
              height={13}
              rx={2.5}
              fill="#E07A38"
              transform="rotate(-18 86 64)"
            />
            <Rect
              x={143}
              y={58}
              width={5}
              height={13}
              rx={2.5}
              fill="#E07A38"
              transform="rotate(18 145 64)"
            />
          </G>

          {/* Cute tiny pale-orange freckle near nose like the photo */}
          <Ellipse cx={104} cy={112} rx={4.5} ry={3} fill="#F4A261" fillOpacity="0.7" />

          {/* Soft blush cheeks */}
          <Ellipse cx={79} cy={112} rx={7.5} ry={4} fill="#F4A7B9" fillOpacity="0.6" />
          <Ellipse cx={153} cy={112} rx={7.5} ry={4} fill="#F4A7B9" fillOpacity="0.6" />

          {/* Eyes per pose */}
          {isCelebrating ? (
            <G>
              <Path
                d="M86 99 Q94 90 102 99"
                stroke="#1E2028"
                strokeWidth={3.4}
                strokeLinecap="round"
                fill="none"
              />
              <Path
                d="M130 99 Q138 90 146 99"
                stroke="#1E2028"
                strokeWidth={3.4}
                strokeLinecap="round"
                fill="none"
              />
            </G>
          ) : (
            <G>
              <Circle
                cx={isThinking ? 96.5 : 94}
                cy={isThinking ? 94.5 : 97}
                r={7.5}
                fill="#1E2028"
              />
              <Circle
                cx={isThinking ? 94 : 91.5}
                cy={isThinking ? 92 : 94.5}
                r={2.5}
                fill="#FFFFFF"
              />
              <Circle
                cx={isThinking ? 140.5 : 138}
                cy={isThinking ? 94.5 : 97}
                r={7.5}
                fill="#1E2028"
              />
              <Circle
                cx={isThinking ? 138 : 135.5}
                cy={isThinking ? 92 : 94.5}
                r={2.5}
                fill="#FFFFFF"
              />
            </G>
          )}

          {/* Sleek round finance glasses */}
          <Circle
            cx={94}
            cy={97}
            r={16.5}
            stroke="#23262F"
            strokeWidth={3.2}
            fill="#FFFFFF"
            fillOpacity="0.12"
          />
          <Circle
            cx={138}
            cy={97}
            r={16.5}
            stroke="#23262F"
            strokeWidth={3.2}
            fill="#FFFFFF"
            fillOpacity="0.12"
          />
          <Path
            d="M110.5 96 Q116 92 121.5 96"
            stroke="#23262F"
            strokeWidth={3.2}
            strokeLinecap="round"
            fill="none"
          />
          <Line
            x1={84}
            y1={89}
            x2={89}
            y2={84}
            stroke="#FFFFFF"
            strokeWidth={2}
            strokeLinecap="round"
            strokeOpacity="0.7"
          />
          <Line
            x1={128}
            y1={89}
            x2={133}
            y2={84}
            stroke="#FFFFFF"
            strokeWidth={2}
            strokeLinecap="round"
            strokeOpacity="0.7"
          />

          {/* Cute nose & mouth */}
          <Path d="M112 106 L120 106 L116 111 Z" fill="#F2849E" />
          {isThinking ? (
            <Path
              d="M110 116 Q116 113 122 116"
              stroke="#23262F"
              strokeWidth={2.5}
              strokeLinecap="round"
              fill="none"
            />
          ) : isCelebrating ? (
            <Path
              d="M106 114 Q116 125 126 114 Z"
              fill="#F2849E"
              stroke="#23262F"
              strokeWidth={2.4}
              strokeLinejoin="round"
            />
          ) : (
            <Path
              d="M107 115 Q111.5 120 116 114 Q120.5 120 125 115"
              stroke="#23262F"
              strokeWidth={2.6}
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
          )}

          {/* Whiskers */}
          <Line
            x1={52}
            y1={102}
            x2={70}
            y2={105}
            stroke="#9C8F84"
            strokeWidth={2}
            strokeLinecap="round"
          />
          <Line
            x1={50}
            y1={111}
            x2={69}
            y2={111}
            stroke="#9C8F84"
            strokeWidth={2}
            strokeLinecap="round"
          />
          <Line
            x1={162}
            y1={105}
            x2={180}
            y2={102}
            stroke="#9C8F84"
            strokeWidth={2}
            strokeLinecap="round"
          />
          <Line
            x1={163}
            y1={111}
            x2={182}
            y2={111}
            stroke="#9C8F84"
            strokeWidth={2}
            strokeLinecap="round"
          />

          {/* Arthana accent scarf */}
          <Path
            d="M78 134 Q116 149 154 134 C157 144 152 153 142 155 Q116 162 90 155 C80 153 75 144 78 134 Z"
            fill={accentColor}
          />
          <Path d="M132 148 L146 174 L132 178 L122 152 Z" fill={accentColor} />

          {/* Gold collar coin charm */}
          <Circle cx={116} cy={154} r={7} fill={warningColor} stroke="#FFFFFF" strokeWidth={1.8} />

          {/* Bottom white paws */}
          <Ellipse
            cx={92}
            cy={205}
            rx={15}
            ry={9}
            fill="#FFFDF9"
            stroke="#E5DDD3"
            strokeWidth={1.5}
          />
          <Ellipse
            cx={140}
            cy={205}
            rx={15}
            ry={9}
            fill="#FFFDF9"
            stroke="#E5DDD3"
            strokeWidth={1.5}
          />

          {/* POSE 1: COIN */}
          {isCoin && (
            <G>
              <Path
                d="M156 156 C172 146 184 134 188 120"
                stroke="#FFFDF9"
                strokeWidth={16}
                strokeLinecap="round"
                fill="none"
              />
              <Circle cx={189} cy={117} r={9.5} fill="#FFFDF9" stroke="#E5DDD3" strokeWidth={1.5} />

              <Circle cx={194} cy={78} r={20} fill="url(#goldCoinGrad)" />
              <Circle
                cx={194}
                cy={78}
                r={14.5}
                stroke="#FFF7D6"
                strokeWidth={1.6}
                strokeDasharray="3 3"
                fill="none"
              />
              <Path
                d="M194 69 V87 M189.5 73.5 C189.5 71 198.5 71 198.5 74.5 C198.5 78 189.5 78 189.5 81.5 C189.5 84.5 198.5 84.5 198.5 82"
                stroke="#FFFBF0"
                strokeWidth={2.4}
                strokeLinecap="round"
                fill="none"
              />

              <Rect
                x={24}
                y={66}
                width={36}
                height={32}
                rx={10}
                fill="#23262F"
                fillOpacity="0.92"
              />
              <Rect
                x={32}
                y={84}
                width={4.5}
                height={8}
                rx={2}
                fill={accentColor}
                fillOpacity="0.55"
              />
              <Rect
                x={39.5}
                y={79}
                width={4.5}
                height={13}
                rx={2}
                fill={accentColor}
                fillOpacity="0.8"
              />
              <Rect x={47} y={73} width={4.5} height={19} rx={2} fill={accentColor} />

              <Path
                d="M214 48 L216.5 54 L222.5 56.5 L216.5 59 L214 65 L211.5 59 L205.5 56.5 L211.5 54 Z"
                fill={warningColor}
              />
              <Path
                d="M40 124 L41.8 128 L45.8 129.8 L41.8 131.6 L40 135.6 L38.2 131.6 L34.2 129.8 L38.2 128 Z"
                fill={accentColor}
              />
            </G>
          )}

          {/* POSE 2: THINKING */}
          {isThinking && (
            <G>
              {/* Paw resting thoughtfully on chin */}
              <Path
                d="M152 162 C158 144 146 130 132 126"
                stroke="#FFFDF9"
                strokeWidth={15}
                strokeLinecap="round"
                fill="none"
              />
              <Circle cx={130} cy={126} r={9.5} fill="#FFFDF9" stroke="#E5DDD3" strokeWidth={1.5} />

              {/* Floating thought dots + question badge */}
              <Circle cx={175} cy={92} r={4} fill={accentColor} fillOpacity="0.5" />
              <Circle cx={185} cy={80} r={6} fill={accentColor} fillOpacity="0.75" />
              <Circle cx={202} cy={58} r={18} fill={accentColor} />
              <Path
                d="M197 53 C197 49 207 49 207 54 C207 57.5 202 58 202 61.5"
                stroke={accentForeground}
                strokeWidth={2.8}
                strokeLinecap="round"
                fill="none"
              />
              <Circle cx={202} cy={67} r={1.8} fill={accentForeground} />

              {/* Subtle gold idea star on left */}
              <Path
                d="M36 62 L38.5 68 L44.5 70.5 L38.5 73 L36 79 L33.5 73 L27.5 70.5 L33.5 68 Z"
                fill={warningColor}
              />
            </G>
          )}

          {/* POSE 3: CELEBRATING */}
          {isCelebrating && (
            <G>
              {/* Both paws raised in celebration */}
              <Path
                d="M74 156 C54 142 42 126 38 108"
                stroke="#FFFDF9"
                strokeWidth={16}
                strokeLinecap="round"
                fill="none"
              />
              <Circle cx={38} cy={106} r={9.5} fill="#FFFDF9" stroke="#E5DDD3" strokeWidth={1.5} />

              <Path
                d="M158 156 C178 142 190 126 194 108"
                stroke="#FFFDF9"
                strokeWidth={16}
                strokeLinecap="round"
                fill="none"
              />
              <Circle cx={194} cy={106} r={9.5} fill="#FFFDF9" stroke="#E5DDD3" strokeWidth={1.5} />

              {/* Confetti & sparkles */}
              <Path
                d="M116 20 L119 28 L127 31 L119 34 L116 42 L113 34 L105 31 L113 28 Z"
                fill={warningColor}
              />
              <Path
                d="M42 62 L44.5 68 L50.5 70.5 L44.5 73 L42 79 L39.5 73 L33.5 70.5 L39.5 68 Z"
                fill={accentColor}
              />
              <Path
                d="M196 58 L198.5 64 L204.5 66.5 L198.5 69 L196 75 L193.5 69 L187.5 66.5 L193.5 64 Z"
                fill={warningColor}
              />
              <Circle cx={64} cy={40} r={4} fill={warningColor} />
              <Circle cx={170} cy={36} r={4.5} fill={accentColor} />
              <Rect
                x={208}
                y={82}
                width={9}
                height={4}
                rx={2}
                fill={accentColor}
                transform="rotate(-28 212 84)"
              />
              <Rect
                x={22}
                y={86}
                width={9}
                height={4}
                rx={2}
                fill={warningColor}
                transform="rotate(24 26 88)"
              />
            </G>
          )}

          {/* POSE 4: SHIELD */}
          {isShield && (
            <G>
              {/* Shield held neatly at front-right */}
              <Path
                d="M154 156 C164 154 170 158 172 164"
                stroke="#FFFDF9"
                strokeWidth={15}
                strokeLinecap="round"
                fill="none"
              />
              <Path
                d="M180 124 L208 135 V160 C208 178 196 190 180 197 C164 190 152 178 152 160 V135 L180 124 Z"
                fill={accentColor}
                stroke="#FFFFFF"
                strokeWidth={2.5}
              />
              <Path
                d="M169 160 L177 168 L192 151"
                stroke={accentForeground}
                strokeWidth={3.8}
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              />

              {/* Subtle sparkles */}
              <Path
                d="M198 92 L200.5 98 L206.5 100.5 L200.5 103 L198 109 L195.5 103 L189.5 100.5 L195.5 98 Z"
                fill={warningColor}
              />
              <Path
                d="M38 118 L40 123 L45 125 L40 127 L38 132 L36 127 L31 125 L36 123 Z"
                fill={accentColor}
              />
            </G>
          )}
        </Svg>
      </Animated.View>
    </View>
  );
}
