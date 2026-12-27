import { View, type ViewProps } from "react-native";
import { twMerge } from "tailwind-merge";

// Only the action row layout. Dismissal and safe-area insets belong to its host.
export function ArthanaActionGroup({ className, ...props }: ViewProps) {
  return <View {...props} className={twMerge("flex-row gap-3", className)} />;
}
