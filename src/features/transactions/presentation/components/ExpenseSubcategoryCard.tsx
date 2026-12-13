import { Pressable, Text, View } from "react-native";
import { useThemeColor } from "heroui-native/hooks";
import { ArthanaIcon, ArthanaIconBox, type ArthanaIconName } from "@/shared/components/ui";

interface ExpenseSubcategoryCardProps {
  label: string;
  icon: ArthanaIconName;
  amount?: string;
  selected?: boolean;
  dashed?: boolean;
  accessibilityRole?: "button" | "checkbox" | "radio";
  onPress?: () => void;
}

export function ExpenseSubcategoryCard({
  label,
  icon,
  amount,
  selected,
  dashed,
  accessibilityRole,
  onPress,
}: ExpenseSubcategoryCardProps) {
  const foreground = useThemeColor("foreground");

  return (
    <Pressable
      accessibilityRole={accessibilityRole ?? (onPress ? "button" : undefined)}
      accessibilityLabel={label}
      accessibilityState={selected === undefined ? undefined : { checked: selected }}
      accessibilityValue={amount === undefined ? undefined : { text: amount }}
      className={`min-h-14 flex-1 flex-row items-center gap-2 rounded-xl border bg-surface px-2 py-1.5 active:opacity-80 ${selected ? "border-accent" : "border-border"} ${dashed ? "border-dashed" : ""}`}
      onPress={onPress}
    >
      <ArthanaIconBox name={icon} size={13} className="h-6 w-6 shrink-0 rounded-lg" />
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
