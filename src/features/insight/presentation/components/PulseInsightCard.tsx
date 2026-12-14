import { Text, View } from "react-native";
import { useThemeColor } from "heroui-native/hooks";
import { ArthanaGroupedCard, ArthanaIcon } from "@/shared/components/ui";

export interface PulseInsightCardProps {
  title?: string;
  badge?: string;
  message: string;
  className?: string;
}

export function PulseInsightCard({
  title = "Arthana Pulse",
  badge = "Weekly Insight",
  message,
  className,
}: PulseInsightCardProps) {
  const accent = useThemeColor("accent");

  return (
    <View className={className ?? "mx-auto mt-4 w-full max-w-2xl px-5"}>
      <ArthanaGroupedCard>
        <View className="gap-2.5 p-4">
          <View className="flex-row items-center justify-between gap-2">
            <View className="flex-row items-center gap-2">
              <ArthanaIcon name="bolt" size={18} color={accent} />
              <Text accessibilityRole="header" className="text-base font-bold text-foreground">
                {title}
              </Text>
            </View>
            <View className="rounded-full bg-accent/15 px-2.5 py-0.5">
              <Text className="text-xs font-semibold text-accent">{badge}</Text>
            </View>
          </View>
          <Text className="text-sm leading-5 text-muted">{message}</Text>
        </View>
      </ArthanaGroupedCard>
    </View>
  );
}
