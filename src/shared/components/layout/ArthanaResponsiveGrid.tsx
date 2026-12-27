import { View, type ViewProps, type DimensionValue } from "react-native";
import { twMerge } from "tailwind-merge";

export function ArthanaResponsiveGrid({ className, ...props }: ViewProps) {
  return <View {...props} className={twMerge("-mx-1 flex-row flex-wrap", className)} />;
}
function GridItem({ width, style, className, ...props }: ViewProps & { width: DimensionValue }) {
  return (
    <View {...props} style={[{ width }, style]} className={twMerge("px-1 pb-1.5", className)} />
  );
}
ArthanaResponsiveGrid.Item = GridItem;
