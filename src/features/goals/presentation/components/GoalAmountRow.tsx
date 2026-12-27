import { arthanaTypography } from "@/shared/components/ui/ArthanaTypography";
import { Text, View } from "react-native";
import { useThemeColor } from "heroui-native/hooks";
import { useTranslation } from "react-i18next";
import { formatRupiahDisplay } from "@/core/utils/currency";
import { ArthanaGroupedCard, ArthanaIcon, ArthanaIconBox } from "@/shared/components/ui";
import type { Goal } from "../../domain/goal";

export function GoalAmountRow({
  goal,
  amount,
  prefix,
  onPress,
}: {
  goal: Goal;
  amount: number;
  prefix: string;
  onPress: () => void;
}) {
  const { t } = useTranslation();
  const muted = useThemeColor("muted");
  return (
    <ArthanaGroupedCard.Row className="gap-2.5 py-3" onPress={onPress}>
      <ArthanaIconBox name={goal.icon} tone="accent" boxSize={32} size={16} />
      <View className="min-w-0 flex-1 flex-row flex-wrap items-baseline justify-between gap-x-2">
        <Text className="shrink text-sm font-semibold text-foreground">
          {goal.name || t(`goals.samples.${goal.id}`)}
        </Text>
        <Text className={arthanaTypography.amount}>{formatRupiahDisplay(amount, prefix)}</Text>
      </View>
      <ArthanaIcon name="chevronRight" size={15} color={muted} />
    </ArthanaGroupedCard.Row>
  );
}
