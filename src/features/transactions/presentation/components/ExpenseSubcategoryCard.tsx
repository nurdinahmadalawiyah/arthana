import { Pressable, Text, View } from "react-native";
import { useThemeColor } from "heroui-native/hooks";
import { ArthanaIcon, ArthanaIconBox, type ArthanaIconName } from "@/shared/components/ui";

interface ExpenseSubcategoryCardProps {
  label: string;
  icon: ArthanaIconName;
  amount?: string;
  selected?: boolean;
  dashed?: boolean;
  variant?: "compact" | "detail";
  accessibilityRole?: "button" | "checkbox" | "radio";
  onPress?: () => void;
}

export function ExpenseSubcategoryCard({
  label,
  icon,
  amount,
  selected,
  dashed,
  variant = "compact",
  accessibilityRole,
  onPress,
}: ExpenseSubcategoryCardProps) {
  const foreground = useThemeColor("foreground");
  const isDetail = variant === "detail";
  const layoutClassName = isDetail ? "min-h-16 gap-3 px-3 py-2.5" : "min-h-14 gap-2 px-2 py-1.5";

  return (
    <Pressable
      accessibilityRole={accessibilityRole ?? (onPress ? "button" : undefined)}
      accessibilityLabel={label}
      accessibilityState={selected === undefined ? undefined : { checked: selected }}
      accessibilityValue={amount === undefined ? undefined : { text: amount }}
      className={`flex-1 flex-row items-center rounded-xl border bg-surface active:opacity-80 ${layoutClassName} ${selected ? "border-accent" : "border-border"} ${dashed ? "border-dashed" : ""}`}
      onPress={onPress}
    >
      <ArthanaIconBox
        name={icon}
        size={13}
        className={`shrink-0 ${isDetail ? "h-7 w-7 rounded-full" : "h-6 w-6 rounded-lg"}`}
      />
      <View className="min-w-0 flex-1">
        <Text className="text-xs font-medium leading-4 text-foreground">{label}</Text>
        {amount !== undefined && (
          <Text className="text-sm font-bold leading-5 tabular-nums text-foreground">{amount}</Text>
        )}
      </View>
      {selected && <ArthanaIcon name="checkCircle" size={16} color={foreground} />}
    </Pressable>
  );
}
