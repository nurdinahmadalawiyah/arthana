import type { ReactNode } from "react";
import { View } from "react-native";
import { twMerge } from "tailwind-merge";

export function ArthanaMascotHalo({
  children,
  className,
  haloClassName,
}: {
  children: ReactNode;
  className?: string;
  haloClassName?: string;
}) {
  return (
    <View className={twMerge("relative items-center justify-center", className)}>
      <View
        pointerEvents="none"
        className={twMerge("absolute h-48 w-48 rounded-full bg-accent-soft", haloClassName)}
      />
      {children}
    </View>
  );
}
