import { View, type ViewProps } from "react-native";
import { twMerge } from "tailwind-merge";

export interface ArthanaProgressTrackProps extends ViewProps {
  value: number;
  max?: number;
  minFillPercent?: number;
  fillClassName?: string;
}

export function ArthanaProgressTrack({
  value,
  max = 100,
  minFillPercent = 0,
  fillClassName,
  className,
  accessibilityLabel,
  accessibilityValue,
  ...props
}: ArthanaProgressTrackProps) {
  const valid = Number.isFinite(value) && Number.isFinite(max) && max > 0;
  const current = valid ? Math.min(max, Math.max(0, value)) : 0;
  const percent = valid ? Math.min(100, Math.max(minFillPercent, (current / max) * 100)) : 0;
  return (
    <View
      {...props}
      accessibilityRole={accessibilityLabel ? "progressbar" : props.accessibilityRole}
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={
        accessibilityValue ??
        (accessibilityLabel && valid ? { min: 0, max, now: current } : undefined)
      }
      className={twMerge("h-1.5 overflow-hidden rounded-full bg-default", className)}
    >
      <View
        className={twMerge("h-full rounded-full bg-accent", fillClassName)}
        style={{ width: `${percent}%` }}
      />
    </View>
  );
}
