import { Pressable } from "react-native";
import { useThemeColor } from "heroui-native/hooks";
import { ArthanaIcon, type ArthanaIconName } from "../icons/ArthanaIcon";

export function ArthanaHeaderIconButton({
  icon,
  accessibilityLabel,
  onPress,
  size = "md",
}: {
  icon: ArthanaIconName;
  accessibilityLabel: string;
  onPress?: () => void;
  size?: "sm" | "md";
}) {
  const accentForeground = useThemeColor("accent-foreground");
  const sizeClassName = size === "sm" ? "h-9 w-9" : "h-10 w-10";

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      className={`${sizeClassName} items-center justify-center rounded-full border border-accent-foreground/20 bg-accent-foreground/15 active:opacity-75`}
    >
      <ArthanaIcon name={icon} size={size === "sm" ? 18 : 20} color={accentForeground} />
    </Pressable>
  );
}
